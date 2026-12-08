from contextlib import asynccontextmanager
import json
import os
import time
import urllib.error
import urllib.request


from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from backend.database import get_connection, initialize_database


# --------------------------------------------------
# Configuration
# --------------------------------------------------

def get_onlinecompiler_api_key():
    """
    Read the API key from the current process environment.
    On Windows, fall back to the saved User environment variable.
    The key is never printed or returned to the frontend.
    """

    api_key = os.getenv("ONLINECOMPILER_API_KEY", "").strip()

    if api_key:
        return api_key

    if os.name == "nt":
        try:
            import winreg

            with winreg.OpenKey(
                winreg.HKEY_CURRENT_USER,
                "Environment",
            ) as registry_key:
                api_key, _ = winreg.QueryValueEx(
                    registry_key,
                    "ONLINECOMPILER_API_KEY",
                )

            return str(api_key).strip()

        except (OSError, ValueError):
            pass

    return ""


JUDGE0_BASE_URL = "https://api.onlinecompiler.io/api/judge0"

LANGUAGE_IDS = {
    "python": 71,
    "javascript": 63,
    "cpp": 54,
}


# --------------------------------------------------
# Request models
# --------------------------------------------------

class TestCase(BaseModel):
    stdin: str = Field(default="", max_length=10000)
    expected_output: str = Field(max_length=10000)


class ProblemCreate(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    difficulty: str
    category: str = Field(min_length=2, max_length=100)
    description: str = Field(min_length=10)
    test_cases: list[TestCase] = Field(
        default_factory=list,
        max_length=10,
    )


class ProblemUpdate(ProblemCreate):
    pass


class CodeRunRequest(BaseModel):
    source_code: str = Field(min_length=1, max_length=20000)
    language: str
    stdin: str = Field(default="", max_length=10000)


class CodeSubmitRequest(BaseModel):
    source_code: str = Field(min_length=1, max_length=20000)
    language: str
    test_cases: list[TestCase] = Field(min_length=1, max_length=10)


# --------------------------------------------------
# Validation
# --------------------------------------------------

def validate_difficulty(difficulty: str):
    if difficulty not in {"Easy", "Medium", "Hard"}:
        raise HTTPException(
            status_code=422,
            detail="Difficulty must be Easy, Medium, or Hard",
        )


def validate_language(language: str):
    language = language.lower().strip()

    if language not in LANGUAGE_IDS:
        raise HTTPException(
            status_code=422,
            detail="Unsupported language. Use python, javascript, or cpp.",
        )

    return language


# --------------------------------------------------
# Test case database helpers
# --------------------------------------------------

def initialize_test_case_table():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS problem_test_cases (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                problem_id INTEGER NOT NULL,
                stdin TEXT NOT NULL DEFAULT '',
                expected_output TEXT NOT NULL,
                FOREIGN KEY (problem_id) REFERENCES problems(id)
            )
        """)


def get_test_cases(connection, problem_id: int):
    rows = connection.execute(
        """
        SELECT stdin, expected_output
        FROM problem_test_cases
        WHERE problem_id = ?
        ORDER BY id
        """,
        (problem_id,),
    ).fetchall()

    return [dict(row) for row in rows]


def save_test_cases(connection, problem_id: int, test_cases):
    connection.execute(
        "DELETE FROM problem_test_cases WHERE problem_id = ?",
        (problem_id,),
    )

    for test_case in test_cases:
        connection.execute(
            """
            INSERT INTO problem_test_cases
                (problem_id, stdin, expected_output)
            VALUES (?, ?, ?)
            """,
            (
                problem_id,
                test_case.stdin,
                test_case.expected_output,
            ),
        )


def problem_to_dict(connection, row):
    problem = dict(row)
    problem["test_cases"] = get_test_cases(
        connection,
        problem["id"],
    )
    return problem


# --------------------------------------------------
# OnlineCompiler HTTP helper
# --------------------------------------------------

def judge0_request(url: str, method: str = "GET", data=None):
    api_key = get_onlinecompiler_api_key()

    if not api_key:
        raise HTTPException(
            status_code=500,
            detail=(
                "ONLINECOMPILER_API_KEY is unavailable to the backend. "
                "Check the Windows User environment variable and restart "
                "the backend process."
            ),
        )

    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "X-Auth-Token": api_key,
    }

    http_request = urllib.request.Request(
        url,
        data=(
            json.dumps(data).encode("utf-8")
            if data is not None
            else None
        ),
        headers=headers,
        method=method,
    )

    try:
        with urllib.request.urlopen(
            http_request,
            timeout=40,
        ) as response:
            response_text = response.read().decode("utf-8")
            return json.loads(response_text) if response_text else {}

    except urllib.error.HTTPError as exc:
        error_body = exc.read().decode(
            "utf-8",
            errors="replace",
        )

        raise HTTPException(
            status_code=502,
            detail={
                "message": (
                    f"OnlineCompiler returned HTTP {exc.code}."
                ),
                "response": error_body[:1000],
            },
        ) from exc

    except (urllib.error.URLError, TimeoutError) as exc:
        raise HTTPException(
            status_code=502,
            detail=(
                "Could not connect to OnlineCompiler. "
                "Check your network."
            ),
        ) from exc

    except json.JSONDecodeError as exc:
        raise HTTPException(
            status_code=502,
            detail="OnlineCompiler returned an invalid JSON response.",
        ) from exc


# --------------------------------------------------
# Code execution helper
# --------------------------------------------------

def execute_code(
    source_code: str,
    language: str,
    stdin: str = "",
):
    language = validate_language(language)

    payload = {
        "source_code": source_code,
        "language_id": LANGUAGE_IDS[language],
        "stdin": stdin,
    }

    submission = judge0_request(
        f"{JUDGE0_BASE_URL}/submissions/"
        "?base64_encoded=false&wait=false",
        method="POST",
        data=payload,
    )

    token = submission.get("token")

    if not token:
        raise HTTPException(
            status_code=502,
            detail=(
                "The code execution service did not return "
                "a submission token."
            ),
        )

    result_url = (
        f"{JUDGE0_BASE_URL}/submissions/{token}"
        "?base64_encoded=false"
        "&fields=stdout,stderr,compile_output,status,time,memory"
    )

    result = None

    for _ in range(35):
        time.sleep(1)
        result = judge0_request(result_url)
        status = result.get("status") or {}

        if status.get("id") not in (1, 2):
            break

    if result is None:
        raise HTTPException(
            status_code=502,
            detail="No execution result was returned.",
        )

    status = result.get("status") or {}

    if status.get("id") in (1, 2):
        return {
            "status": status.get("description", "Processing"),
            "token": token,
            "output": "",
            "error": (
                "Execution is still processing. Please try again."
            ),
            "time": result.get("time"),
            "memory": result.get("memory"),
        }

    return {
        "status": status.get("description", "Unknown"),
        "output": result.get("stdout") or "",
        "error": (
            result.get("stderr")
            or result.get("compile_output")
            or ""
        ),
        "time": result.get("time"),
        "memory": result.get("memory"),
    }


# --------------------------------------------------
# Database initialization
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    initialize_test_case_table()

    with get_connection() as connection:
        count = connection.execute(
            "SELECT COUNT(*) FROM problems"
        ).fetchone()[0]

        if count == 0:
            sample_problems = [
                (
                    "Two Sum",
                    "Easy",
                    "Arrays",
                    (
                        "Given a list of integers and a target, "
                        "return the indices of two numbers whose "
                        "sum equals the target."
                    ),
                ),
                (
                    "Reverse a String",
                    "Easy",
                    "Strings",
                    "Given a string, return the string in reverse order.",
                ),
                (
                    "Binary Search",
                    "Medium",
                    "Searching",
                    (
                        "Given a sorted list and a target, return "
                        "the target's index, or -1 if it is not found."
                    ),
                ),
            ]

            connection.executemany(
                """
                INSERT INTO problems
                    (title, difficulty, category, description)
                VALUES (?, ?, ?, ?)
                """,
                sample_problems,
            )

    yield


app = FastAPI(
    title="CodeForge API",
    description="An online coding and assessment platform",
    version="1.2.1",
    lifespan=lifespan,
)


# --------------------------------------------------
# General routes
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to CodeForge!",
        "status": "Backend is running successfully",
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


# --------------------------------------------------
# Problem routes
# --------------------------------------------------

@app.get("/problems")
def get_problems():
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT id, title, difficulty, category, description
            FROM problems
            ORDER BY id
            """
        ).fetchall()

        problems = [
            problem_to_dict(connection, row)
            for row in rows
        ]

    return {
        "total": len(problems),
        "problems": problems,
    }


@app.get("/problems/{problem_id}")
def get_problem(problem_id: int):
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT id, title, difficulty, category, description
            FROM problems
            WHERE id = ?
            """,
            (problem_id,),
        ).fetchone()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Problem not found",
            )

        return problem_to_dict(connection, row)


@app.post("/problems", status_code=201)
def create_problem(problem: ProblemCreate):
    validate_difficulty(problem.difficulty)

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO problems
                (title, difficulty, category, description)
            VALUES (?, ?, ?, ?)
            """,
            (
                problem.title,
                problem.difficulty,
                problem.category,
                problem.description,
            ),
        )

        problem_id = cursor.lastrowid

        save_test_cases(
            connection,
            problem_id,
            problem.test_cases,
        )

        row = connection.execute(
            """
            SELECT id, title, difficulty, category, description
            FROM problems
            WHERE id = ?
            """,
            (problem_id,),
        ).fetchone()

        return problem_to_dict(connection, row)


@app.put("/problems/{problem_id}")
def update_problem(
    problem_id: int,
    problem: ProblemUpdate,
):
    validate_difficulty(problem.difficulty)

    with get_connection() as connection:
        existing = connection.execute(
            "SELECT id FROM problems WHERE id = ?",
            (problem_id,),
        ).fetchone()

        if existing is None:
            raise HTTPException(
                status_code=404,
                detail="Problem not found",
            )

        connection.execute(
            """
            UPDATE problems
            SET title = ?, difficulty = ?, category = ?, description = ?
            WHERE id = ?
            """,
            (
                problem.title,
                problem.difficulty,
                problem.category,
                problem.description,
                problem_id,
            ),
        )

        save_test_cases(
            connection,
            problem_id,
            problem.test_cases,
        )

        row = connection.execute(
            """
            SELECT id, title, difficulty, category, description
            FROM problems
            WHERE id = ?
            """,
            (problem_id,),
        ).fetchone()

        return problem_to_dict(connection, row)


@app.delete("/problems/{problem_id}")
def delete_problem(problem_id: int):
    with get_connection() as connection:
        existing = connection.execute(
            "SELECT id FROM problems WHERE id = ?",
            (problem_id,),
        ).fetchone()

        if existing is None:
            raise HTTPException(
                status_code=404,
                detail="Problem not found",
            )

        connection.execute(
            "DELETE FROM problem_test_cases WHERE problem_id = ?",
            (problem_id,),
        )

        connection.execute(
            "DELETE FROM problems WHERE id = ?",
            (problem_id,),
        )

    return {
        "message": "Problem deleted successfully",
        "problem_id": problem_id,
    }


# --------------------------------------------------
# Run code
# --------------------------------------------------

@app.post("/run")
def run_code(request: CodeRunRequest):
    return execute_code(
        source_code=request.source_code,
        language=request.language,
        stdin=request.stdin,
    )


# --------------------------------------------------
# Submit code
# --------------------------------------------------

@app.post("/submit")
def submit_code(request: CodeSubmitRequest):
    language = validate_language(request.language)

    results = []
    passed_count = 0

    for index, test_case in enumerate(
        request.test_cases,
        start=1,
    ):
        execution = execute_code(
            source_code=request.source_code,
            language=language,
            stdin=test_case.stdin,
        )

        actual_output = execution["output"]
        expected_output = test_case.expected_output

        passed = (
            execution["status"] == "Accepted"
            and not execution["error"]
            and actual_output.strip() == expected_output.strip()
        )

        if passed:
            passed_count += 1

        results.append({
            "test_case": index,
            "passed": passed,
            "status": execution["status"],
            "input": test_case.stdin,
            "expected_output": expected_output,
            "actual_output": actual_output,
            "error": execution["error"],
            "time": execution["time"],
            "memory": execution["memory"],
        })

        if execution["status"] != "Accepted" or execution["error"]:
            break

    total_test_cases = len(request.test_cases)

    return {
        "status": (
            "Accepted"
            if passed_count == total_test_cases
            else "Wrong Answer"
        ),
        "passed": passed_count,
        "total": total_test_cases,
        "results": results,
    }

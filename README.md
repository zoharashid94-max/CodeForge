# CodeForge 

CodeForge is a web-based coding platform I developed to make programming practice more convenient. It provides a place to explore coding problems, write solutions in an online editor, run code, and check the results without switching between different tools.

I built this project to strengthen my practical development skills and explore how a frontend, backend, and online code execution service work together in a single application.

##  Features

- **Coding Problems:** Browse programming problems and find them using search and filters.
- **Online Code Editor:** Write and edit code using the Monaco Editor.
- **Multiple Languages:** Choose between Python, JavaScript, and C++.
- **Run Code:** Execute code and view the output or error messages.
- **Custom Input:** Provide your own input when running a solution.
- **Starter Code:** Get a starting template for supported problems.
- **Reset Code:** Restore the starter code when needed.
- **Output Management:** Clear previous execution results.
- **Backend API:** Handle application requests through FastAPI.

##  Technologies Used

**Frontend**
- React
- Vite
- Monaco Editor
- CSS

**Backend**
- Python
- FastAPI
- Uvicorn

**Other Tools**
- Online compiler API for code execution
- Git and GitHub for version control

##  Project Structure

```text
CodeForge/
├── backend/
│   ├── main.py
│   └── database.py
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── package-lock.json
└── requirements.txt
```


##  Running the Project Locally

### Prerequisites

- Python
- Node.js and npm
- An API key for the configured online compiler service

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd CodeForge
```

Replace `YOUR_REPOSITORY_URL` with the URL of your GitHub repository.

### 2. Set up the backend

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Configure the online compiler API key using the environment variable expected by the backend. Keep your API key private.

Start the backend:

```bash
python -m uvicorn backend.main:app --reload
```

The API will be available at `http://127.0.0.1:8000`.

You can explore the API documentation at `http://127.0.0.1:8000/docs`.

### 3. Set up the frontend

Open a separate terminal and run:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed in the terminal to use CodeForge.



---

*CodeForge is a local development project and is not currently deployed as a live public application.*

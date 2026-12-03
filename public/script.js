
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");

// READ
async function fetchTodos() {
    try {
        const response = await fetch("/api/todos");

        if (!response.ok) {
            throw new Error("Errore nel caricamento");
        }

        const todos = await response.json();

        todoList.innerHTML = "";

        todos.forEach((todo) => {
            const li = document.createElement("li");
            li.className = "todo-item";
            li.dataset.id = todo.id;
            li.dataset.completed = todo.completed;

            const taskInfo = document.createElement("div");
            taskInfo.className = "task-info";

            const input = document.createElement("input");
            input.type = "text";
            input.value = todo.title;
            input.disabled = true;

            const date = document.createElement("span");
            if (todo.created_at) {
              const createdAt = new Date(
                  todo.created_at.replace(" ", "T") + "Z"
              );
          
              date.textContent = "Creato il: " +
                  createdAt.toLocaleString("it-IT");
          } else {
              date.textContent = "Data non disponibile";
          }

            taskInfo.appendChild(input);
            taskInfo.appendChild(date);

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = () => editTodo(todo.id);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteTodo(todo.id);

            li.appendChild(taskInfo);
            li.appendChild(editButton);
            li.appendChild(deleteButton);

            todoList.appendChild(li);
        });

    } catch (error) {
        console.error("Errore:", error);
    }
}

// CREATE
async function addTodo(title) {
    try {
        const response = await fetch("/api/todos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title: title })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || "Errore durante l'aggiunta");
        }

        await fetchTodos();

    } catch (error) {
        console.error("Errore:", error);
        alert(error.message);
    }
}

// UPDATE
async function editTodo(id) {
    const li = document.querySelector(`[data-id='${id}']`);
    const input = li.querySelector("input");
    const editButton = li.querySelector("button");

    input.disabled = false;
    input.focus();

    editButton.textContent = "Save";

    editButton.onclick = async function () {
        const updatedTitle = input.value;

        const response = await fetch(`/api/todos/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: updatedTitle,
                completed: Number(li.dataset.completed)
            })
        });

        if (!response.ok) {
            alert("Errore durante la modifica");
            return;
        }

        await fetchTodos();
    };
}

// DELETE
async function deleteTodo(id) {
    const response = await fetch(`/api/todos/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        alert("Errore durante l'eliminazione");
        return;
    }

    await fetchTodos();
}

// FORM
todoForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const title = todoInput.value.trim();

    if (title === "") {
        return;
    }

    await addTodo(title);
    todoInput.value = "";
});

// Avvio
fetchTodos();

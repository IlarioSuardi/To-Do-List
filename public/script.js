
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");

// READ: carica tutti i task
async function fetchTodos() {
    try {
        const response = await fetch("/api/todos");

        if (!response.ok) {
            throw new Error("Errore nel caricamento dei task");
        }

        const todos = await response.json();

        todoList.innerHTML = "";

        todos.forEach((todo) => {
            const li = document.createElement("li");
            li.className = "todo-item";
            li.dataset.id = todo.id;

            // Campo del titolo
            const input = document.createElement("input");
            input.type = "text";
            input.value = todo.title;
            input.disabled = true;

            // Checkbox completamento
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "todo-checkbox";
            checkbox.checked = Number(todo.completed) === 1;

            // Data e ora di creazione
            const date = document.createElement("span");
            date.className = "created-date";

            if (todo.created_at) {
                const createdAt = new Date(
                    todo.created_at.replace(" ", "T") + "Z"
                );

                date.textContent = "Creato il: " +
                    createdAt.toLocaleString("it-IT");
            } else {
                date.textContent = "Data non disponibile";
            }

            // Data e ora dell'ultima modifica
            const modifiedDate = document.createElement("span");
            modifiedDate.className = "modified-date";

            if (todo.modified_at) {
                const modifiedAt = new Date(
                    todo.modified_at.replace(" ", "T") + "Z"
                );

                modifiedDate.textContent = "Modificato il: " +
                    modifiedAt.toLocaleString("it-IT");
            } else {
                modifiedDate.textContent = "Mai modificato";
            }

            // Pulsante Edit
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = () => editTodo(todo.id);

            // Pulsante Delete
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteTodo(todo.id);

            // Aggiornamento checkbox nel database
            checkbox.addEventListener("change", async () => {
                await updateTodo(
                    todo.id,
                    input.value,
                    checkbox.checked
                );
                await fetchTodos();
            });

            // Inserimento elementi nella riga
            li.appendChild(input);
            li.appendChild(checkbox);
            li.appendChild(date);
            li.appendChild(modifiedDate);
            li.appendChild(editButton);
            li.appendChild(deleteButton);

            todoList.appendChild(li);
        });

    } catch (error) {
        console.error("Errore:", error);
        alert("Errore durante il caricamento dei task");
    }
}

// CREATE: aggiunge un task
async function addTodo(title) {
    try {
        const response = await fetch("/api/todos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title })
        });

        if (!response.ok) {
            throw new Error("Errore durante l'aggiunta");
        }

        await fetchTodos();

    } catch (error) {
        console.error("Errore:", error);
        alert("Errore durante l'aggiunta del task");
    }
}

// UPDATE: modifica titolo e completamento
async function updateTodo(id, title, completed) {
    try {
        const response = await fetch(`/api/todos/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                completed: completed ? 1 : 0
            })
        });

        if (!response.ok) {
            throw new Error("Errore durante l'aggiornamento");
        }

    } catch (error) {
        console.error("Errore:", error);
        alert("Errore durante il salvataggio");
        await fetchTodos();
    }
}

// EDIT: abilita la modifica del titolo
async function editTodo(id) {
    const li = document.querySelector(`[data-id='${id}']`);

    const input = li.querySelector("input[type='text']");
    const checkbox = li.querySelector(".todo-checkbox");
    const editButton = li.querySelector("button");

    input.disabled = false;
    input.focus();

    editButton.textContent = "Save";

    editButton.onclick = async function () {
        const updatedTitle = input.value.trim();

        if (updatedTitle === "") {
            alert("Il titolo non può essere vuoto");
            return;
        }

        await updateTodo(
            id,
            updatedTitle,
            checkbox.checked
        );

        await fetchTodos();
    };
}

// DELETE: elimina un task
async function deleteTodo(id) {
    try {
        const response = await fetch(`/api/todos/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Errore durante l'eliminazione");
        }

        await fetchTodos();

    } catch (error) {
        console.error("Errore:", error);
        alert("Errore durante l'eliminazione");
    }
}

// FORM: gestione aggiunta task
todoForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = todoInput.value.trim();

    if (title !== "") {
        addTodo(title);
        todoInput.value = "";
    }
});

// Caricamento iniziale
fetchTodos();

// ===== CONFIGURACIÓN INICIAL =====
// Variables globales para manejar el estado de la aplicación
const welcomeScreen = document.getElementById('welcomeScreen');
const appContainer = document.getElementById('appContainer');
const startButton = document.getElementById('startButton');
const taskInput = document.getElementById('taskInput');
const taskDate = document.getElementById('taskDate');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksList = document.getElementById('tasksList');
const emptyState = document.getElementById('emptyState');
const filterButtons = document.querySelectorAll('.filter-btn');
const particlesContainer = document.getElementById('particlesContainer');

// Cargar tareas desde localStorage o inicializar array vacío
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// ===== EFECTOS DE LA PANTALLA DE BIENVENIDA =====
function createParticles() {
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');

        // Posición y tamaño aleatorios
        const size = Math.random() * 10 + 5;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.opacity = Math.random() * 0.5 + 0.3;
        particle.style.animationDelay = `${Math.random() * 5}s`;

        particlesContainer.appendChild(particle);
    }
}

// ===== TRANSICIÓN ENTRE PANTALLAS =====
function startApp() {
    welcomeScreen.classList.add('hidden');
    setTimeout(() => {
        appContainer.classList.add('visible');
        renderTasks();
    }, 1000);
}

// ===== GESTIÓN DE TAREAS =====
function renderTasks() {
    tasksList.innerHTML = '';

    // Filtrar tareas según selección
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'all') return true;
        if (currentFilter === 'pending') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    // Mostrar estado vacío si no hay tareas
    if (filteredTasks.length === 0) {
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    // Crear elementos para cada tarea
    filteredTasks.forEach((task, index) => {
        const taskElement = document.createElement('li');
        taskElement.classList.add('task-item');
        if (task.completed) taskElement.classList.add('completed');

        taskElement.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                   onchange="toggleTask(${index})">
            <div class="task-content">
                <div class="task-text">${task.text}</div>
                <div class="task-date">${task.date || 'Sin fecha'}</div>
                ${task.holiday ? `<div class="task-holiday">${task.holiday}</div>` : ''}
            </div>
            <div class="task-actions">
                <button class="action-btn delete-btn" onclick="deleteTask(${index})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        tasksList.appendChild(taskElement);
    });
}

async function addTask() {
    const text = taskInput.value.trim();
    const date = taskDate.value;

    if (!text) {
        // Efecto de sacudida si el input está vacío
        taskInput.style.animation = 'shake 0.5s';
        setTimeout(() => taskInput.style.animation = '', 500);
        return;
    }

    // Verificar si es feriado (usando API pública)
    let holidayInfo = '';
    if (date) {
        try {
            holidayInfo = await checkHoliday(date, 'MX');
        } catch (error) {
            console.log('No se pudo verificar feriado');
        }
    }

    // Crear nueva tarea
    const newTask = {
        text,
        date: date || 'Sin fecha específica',
        completed: false,
        holiday: holidayInfo,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks();

    // Limpiar inputs
    taskInput.value = '';
    taskDate.value = '';
    taskInput.focus();

    renderTasks();
}

function toggleTask(index) {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
}

function deleteTask(index) {
    const taskElement = document.querySelectorAll('.task-item')[index];
    taskElement.style.opacity = '0';
    taskElement.style.transform = 'translateX(100px)';

    setTimeout(() => {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
    }, 300);
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ===== API DE FERIADOS =====
async function checkHoliday(date, country) {
    const year = date.split('-')[0];

    try {
        const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`);
        const holidays = await response.json();

        const holiday = holidays.find(h => h.date === date);
        return holiday ? `Feriado: ${holiday.localName}` : '';
    } catch (error) {
        console.error('Error al verificar feriados:', error);
        return '';
    }
}

// ===== FILTRADO DE TAREAS =====
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentFilter = button.dataset.filter;
        renderTasks();
    });
});

// ===== EVENT LISTENERS =====
startButton.addEventListener('click', startApp);
addTaskBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    if (tasks.length > 0) {
        startApp();
    }
});

// Animación de sacudida para inputs
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

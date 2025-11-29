// 전역 변수
let todos = [];
let currentView = 'list';
let currentDate = new Date();
let editingTodoId = null;

// DOM 요소
const todoInput = document.getElementById('todoInput');
const todoDate = document.getElementById('todoDate');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const listView = document.getElementById('listView');
const calendarView = document.getElementById('calendarView');
const calendar = document.getElementById('calendar');
const currentMonthEl = document.getElementById('currentMonth');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const editModal = document.getElementById('editModal');
const editTodoInput = document.getElementById('editTodoInput');
const editTodoDate = document.getElementById('editTodoDate');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

// 초기화
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    setTodayDate();
    renderTodos();
    renderCalendar();
    attachEventListeners();
});

// 오늘 날짜로 초기 설정
function setTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    todoDate.value = `${year}-${month}-${day}`;
}

// 이벤트 리스너 등록
function attachEventListeners() {
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    // 뷰 전환 버튼
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            switchView(view);
        });
    });

    // 달력 네비게이션
    prevMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    // 모달 버튼
    saveEditBtn.addEventListener('click', saveEdit);
    cancelEditBtn.addEventListener('click', closeModal);

    // 모달 외부 클릭시 닫기
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeModal();
    });
}

// 뷰 전환
function switchView(view) {
    currentView = view;
    
    // 버튼 활성화 상태 변경
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.view === view) {
            btn.classList.add('active');
        }
    });

    // 뷰 컨테이너 전환
    if (view === 'list') {
        listView.classList.add('active');
        calendarView.classList.remove('active');
        renderTodos();
    } else {
        listView.classList.remove('active');
        calendarView.classList.add('active');
        renderCalendar();
    }
}

// 할 일 추가
function addTodo() {
    const text = todoInput.value.trim();
    const date = todoDate.value;

    if (!text) {
        alert('할 일을 입력해주세요!');
        return;
    }

    if (!date) {
        alert('날짜를 선택해주세요!');
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        date: date,
        completed: false
    };

    todos.push(todo);
    saveTodos();
    
    todoInput.value = '';
    setTodayDate();
    
    if (currentView === 'list') {
        renderTodos();
    } else {
        renderCalendar();
    }
}

// 할 일 수정 (모달 열기)
function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    editingTodoId = id;
    editTodoInput.value = todo.text;
    editTodoDate.value = todo.date;
    editModal.classList.add('active');
}

// 수정 저장
function saveEdit() {
    const text = editTodoInput.value.trim();
    const date = editTodoDate.value;

    if (!text) {
        alert('할 일을 입력해주세요!');
        return;
    }

    if (!date) {
        alert('날짜를 선택해주세요!');
        return;
    }

    const todoIndex = todos.findIndex(t => t.id === editingTodoId);
    if (todoIndex !== -1) {
        todos[todoIndex].text = text;
        todos[todoIndex].date = date;
        saveTodos();
        
        if (currentView === 'list') {
            renderTodos();
        } else {
            renderCalendar();
        }
    }

    closeModal();
}

// 모달 닫기
function closeModal() {
    editModal.classList.remove('active');
    editingTodoId = null;
    editTodoInput.value = '';
    editTodoDate.value = '';
}

// 할 일 삭제
function deleteTodo(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        
        if (currentView === 'list') {
            renderTodos();
        } else {
            renderCalendar();
        }
    }
}

// 리스트 렌더링
function renderTodos() {
    todoList.innerHTML = '';

    if (todos.length === 0) {
        todoList.innerHTML = '<div class="text-center text-gray-400 py-12 sm:py-16"><p class="text-lg sm:text-xl">🎯 할 일이 없습니다.<br>새로운 할 일을 추가해보세요!</p></div>';
        return;
    }

    // 날짜순으로 정렬
    const sortedTodos = [...todos].sort((a, b) => new Date(a.date) - new Date(b.date));

    sortedTodos.forEach(todo => {
        const todoItem = document.createElement('div');
        todoItem.className = 'todo-item';
        
        const dateObj = new Date(todo.date + 'T00:00:00');
        const formattedDate = `${dateObj.getFullYear()}년 ${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일`;
        
        todoItem.innerHTML = `
            <div class="todo-content">
                <div class="todo-text">${escapeHtml(todo.text)}</div>
                <div class="todo-date">📅 ${formattedDate}</div>
            </div>
            <div class="todo-actions">
                <button class="btn-edit" onclick="editTodo(${todo.id})">✏️ 수정</button>
                <button class="btn-delete" onclick="deleteTodo(${todo.id})">🗑️ 삭제</button>
            </div>
        `;
        
        todoList.appendChild(todoItem);
    });
}

// HTML 이스케이프 함수
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 달력 렌더링
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // 월 표시
    currentMonthEl.textContent = `${year}년 ${month + 1}월`;
    
    // 달력 초기화
    calendar.innerHTML = '';
    
    // 요일 헤더
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    days.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        calendar.appendChild(dayHeader);
    });
    
    // 이번 달의 첫날과 마지막 날
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);
    
    const firstDayOfWeek = firstDay.getDay();
    const lastDate = lastDay.getDate();
    const prevLastDate = prevLastDay.getDate();
    
    // 이전 달의 날짜들
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
        const day = prevLastDate - i;
        const dayEl = createDayElement(year, month - 1, day, true);
        calendar.appendChild(dayEl);
    }
    
    // 이번 달의 날짜들
    for (let day = 1; day <= lastDate; day++) {
        const dayEl = createDayElement(year, month, day, false);
        calendar.appendChild(dayEl);
    }
    
    // 다음 달의 날짜들 (6주 채우기)
    const totalCells = calendar.children.length - 7; // 요일 헤더 제외
    const remainingCells = 42 - totalCells; // 6주 * 7일
    for (let day = 1; day <= remainingCells; day++) {
        const dayEl = createDayElement(year, month + 1, day, true);
        calendar.appendChild(dayEl);
    }
}

// 날짜 셀 생성
function createDayElement(year, month, day, isOtherMonth) {
    const dayEl = document.createElement('div');
    dayEl.className = 'calendar-day';
    
    if (isOtherMonth) {
        dayEl.classList.add('other-month');
    }
    
    // 날짜 문자열 생성
    const date = new Date(year, month, day);
    const dateString = formatDate(date);
    
    // 오늘 날짜 표시
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
        dayEl.classList.add('today');
    }
    
    // 날짜 번호
    const dayNumber = document.createElement('div');
    dayNumber.className = 'day-number';
    dayNumber.textContent = day;
    dayEl.appendChild(dayNumber);
    
    // 해당 날짜의 할 일들
    const dayTodos = todos.filter(todo => todo.date === dateString);
    
    if (dayTodos.length > 0) {
        const todosContainer = document.createElement('div');
        todosContainer.className = 'day-todos';
        
        // 최대 3개만 표시 (모바일 고려)
        const displayTodos = dayTodos.slice(0, 3);
        displayTodos.forEach(todo => {
            const todoItem = document.createElement('div');
            todoItem.className = 'day-todo-item';
            todoItem.textContent = todo.text.length > 15 ? todo.text.substring(0, 15) + '...' : todo.text;
            todoItem.title = todo.text; // 전체 텍스트는 툴팁으로
            todoItem.addEventListener('click', (e) => {
                e.stopPropagation();
                editTodo(todo.id);
            });
            todosContainer.appendChild(todoItem);
        });
        
        // 더 많은 할 일이 있으면 표시
        if (dayTodos.length > 3) {
            const moreItem = document.createElement('div');
            moreItem.className = 'day-todo-item';
            moreItem.textContent = `+${dayTodos.length - 3}개 더`;
            moreItem.style.fontWeight = 'bold';
            moreItem.style.textAlign = 'center';
            todosContainer.appendChild(moreItem);
        }
        
        dayEl.appendChild(todosContainer);
    }
    
    return dayEl;
}

// 날짜 포맷팅 (YYYY-MM-DD)
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// 로컬스토리지에 저장
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 로컬스토리지에서 불러오기
function loadTodos() {
    const stored = localStorage.getItem('todos');
    if (stored) {
        todos = JSON.parse(stored);
    }
}


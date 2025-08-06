// 투두리스트 애플리케이션
class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentDate = new Date();
        this.currentMonth = this.currentDate.getMonth();
        this.currentYear = this.currentDate.getFullYear();
        this.editingTodoId = null;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderTodos();
        this.renderCalendar();
        this.setDefaultDate();
    }

    setupEventListeners() {
        // 할일 추가 폼
        document.getElementById('todoForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        // 뷰 토글 버튼
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchView(e.target.dataset.view);
            });
        });

        // 달력 네비게이션
        document.getElementById('prevMonth').addEventListener('click', () => {
            this.changeMonth(-1);
        });

        document.getElementById('nextMonth').addEventListener('click', () => {
            this.changeMonth(1);
        });

        // 모달 이벤트
        document.getElementById('editForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEdit();
        });

        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        document.querySelector('.cancel-btn').addEventListener('click', () => {
            this.closeModal();
        });

        // 모달 외부 클릭 시 닫기
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('editModal');
            if (e.target === modal) {
                this.closeModal();
            }
        });
    }

    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('todoDate').value = today;
    }

    addTodo() {
        const input = document.getElementById('todoInput');
        const dateInput = document.getElementById('todoDate');
        
        const text = input.value.trim();
        const date = dateInput.value;
        
        if (!text || !date) return;

        const todo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.renderTodos();
        this.renderCalendar();
        
        input.value = '';
        this.setDefaultDate();
    }

    deleteTodo(id) {
        if (confirm('정말로 이 할일을 삭제하시겠습니까?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.renderTodos();
            this.renderCalendar();
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodos();
            this.renderCalendar();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            this.editingTodoId = id;
            document.getElementById('editInput').value = todo.text;
            document.getElementById('editDate').value = todo.date;
            document.getElementById('editModal').style.display = 'block';
        }
    }

    saveEdit() {
        const text = document.getElementById('editInput').value.trim();
        const date = document.getElementById('editDate').value;
        
        if (!text || !date) return;

        const todo = this.todos.find(todo => todo.id === this.editingTodoId);
        if (todo) {
            todo.text = text;
            todo.date = date;
            this.saveTodos();
            this.renderTodos();
            this.renderCalendar();
        }

        this.closeModal();
    }

    closeModal() {
        document.getElementById('editModal').style.display = 'none';
        this.editingTodoId = null;
    }

    switchView(view) {
        // 버튼 활성화 상태 변경
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');

        // 뷰 전환
        document.querySelectorAll('.view-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${view}View`).classList.add('active');

        // 달력 뷰로 전환 시 달력 다시 렌더링
        if (view === 'calendar') {
            this.renderCalendar();
        }
    }

    changeMonth(delta) {
        this.currentMonth += delta;
        
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        } else if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }

        this.renderCalendar();
    }

    renderTodos() {
        const todoList = document.getElementById('todoList');
        todoList.innerHTML = '';

        if (this.todos.length === 0) {
            todoList.innerHTML = '<div class="empty-state">할일이 없습니다. 새로운 할일을 추가해보세요!</div>';
            return;
        }

        // 날짜별로 정렬
        const sortedTodos = [...this.todos].sort((a, b) => {
            if (a.date === b.date) {
                return new Date(a.createdAt) - new Date(b.createdAt);
            }
            return a.date.localeCompare(b.date);
        });

        sortedTodos.forEach(todo => {
            const todoItem = this.createTodoElement(todo);
            todoList.appendChild(todoItem);
        });
    }

    createTodoElement(todo) {
        const todoItem = document.createElement('div');
        todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        todoItem.dataset.id = todo.id;

        const date = new Date(todo.date);
        const formattedDate = `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;

        todoItem.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <div class="todo-content">
                <div class="todo-text">${todo.text}</div>
                <div class="todo-date">${formattedDate}</div>
            </div>
            <div class="todo-actions">
                <button class="edit-btn">수정</button>
                <button class="delete-btn">삭제</button>
            </div>
        `;

        // 이벤트 리스너 추가
        const checkbox = todoItem.querySelector('.todo-checkbox');
        const editBtn = todoItem.querySelector('.edit-btn');
        const deleteBtn = todoItem.querySelector('.delete-btn');

        checkbox.addEventListener('change', () => {
            this.toggleTodo(todo.id);
        });

        editBtn.addEventListener('click', () => {
            this.editTodo(todo.id);
        });

        deleteBtn.addEventListener('click', () => {
            this.deleteTodo(todo.id);
        });

        return todoItem;
    }

    renderCalendar() {
        const calendarDays = document.getElementById('calendarDays');
        const currentMonthElement = document.getElementById('currentMonth');
        
        // 현재 월 표시
        const monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', 
                           '7월', '8월', '9월', '10월', '11월', '12월'];
        currentMonthElement.textContent = `${this.currentYear}년 ${monthNames[this.currentMonth]}`;

        // 달력 생성
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        calendarDays.innerHTML = '';

        for (let i = 0; i < 42; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);

            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            const isCurrentMonth = currentDate.getMonth() === this.currentMonth;
            const isToday = this.isToday(currentDate);
            
            if (!isCurrentMonth) {
                dayElement.classList.add('other-month');
            }
            if (isToday) {
                dayElement.classList.add('today');
            }

            // 수정: 현지 시간 기준 YYYY-MM-DD 포맷 사용
            const dateString = this.formatDate(currentDate);
            const dayTodos = this.todos.filter(todo => todo.date === dateString);

            dayElement.innerHTML = `
                <div class="day-number">${currentDate.getDate()}</div>
                <div class="day-todos">
                    ${dayTodos.map(todo => `
                        <div class="day-todo-item" title="${todo.text}">
                            ${todo.text.length > 8 ? todo.text.substring(0, 8) + '...' : todo.text}
                        </div>
                    `).join('')}
                </div>
            `;

            // 날짜 클릭 시 해당 날짜로 할일 추가 폼 설정
            dayElement.addEventListener('click', () => {
                if (isCurrentMonth) {
                    document.getElementById('todoDate').value = dateString;
                    document.getElementById('todoInput').focus();
                }
            });

            calendarDays.appendChild(dayElement);
        }
    }

    isToday(date) {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    // YYYY-MM-DD 포맷을 현지 시간 기준으로 반환하는 헬퍼 함수
    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}

// 애플리케이션 시작
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});

// 빈 상태 스타일 추가
const style = document.createElement('style');
style.textContent = `
    .empty-state {
        text-align: center;
        padding: 40px;
        color: #999;
        font-size: 16px;
        background: #f8f9ff;
        border-radius: 20px;
        margin: 20px;
    }
`;
document.head.appendChild(style); 
const todoInput = document.getElementById('todo-input');
const prioritySelect = document.getElementById('priority-select');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const statusBar = document.getElementById('status-bar');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const todayDateEl = document.getElementById('today-date');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearAllBtn = document.getElementById('clear-all-btn'); // [추가]

// 우선순위 한글 라벨 매핑
const PRIORITY_LABELS = {
  high: '높음',
  medium: '보통',
  low: '낮음'
};

// 오늘 날짜 자동 표시
function setTodayDate() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const date = now.getDate();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  todayDateEl.textContent = `${month}월 ${date}일 (${days[now.getDay()]})`;
}

// 할 일 데이터 배열 및 현재 필터 상태
let todos = [];
let currentFilter = 'all'; // 'all' | 'active' | 'completed'

// localStorage에 할 일 목록 저장
function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// localStorage에서 할 일 목록 복원
function loadTodos() {
  const savedTodos = localStorage.getItem('todos');

  if (!savedTodos) {
    todos = [];
    return;
  }

  try {
    const parsedTodos = JSON.parse(savedTodos);
    if (Array.isArray(parsedTodos)) {
      todos = parsedTodos.map((todo) => ({
        ...todo,
        priority: todo.priority || 'medium'
      }));
    } else {
      todos = [];
    }
  } catch (error) {
    console.error('저장된 데이터를 불러오는 중 오류가 발생했습니다:', error);
    todos = [];
  }
}

// 현재 필터 조건에 맞는 목록 반환
function getFilteredTodos() {
  if (currentFilter === 'active') {
    return todos.filter((todo) => !todo.completed);
  }
  if (currentFilter === 'completed') {
    return todos.filter((todo) => todo.completed);
  }
  return todos;
}

// 리스트 렌더링
function renderTodos() {
  todoList.innerHTML = '';

  const filteredTodos = getFilteredTodos();

  if (filteredTodos.length === 0) {
    const emptyLi = document.createElement('li');
    emptyLi.className = 'empty-message';
    emptyLi.textContent =
      todos.length === 0
        ? '등록된 할 일이 없습니다. 위에서 할 일을 추가해 보세요!'
        : '해당 상태의 할 일이 없습니다.';
    todoList.appendChild(emptyLi);
    updateStatus();
    return;
  }

  filteredTodos.forEach((todo) => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'todo-content';
    contentDiv.setAttribute('data-tooltip', '클릭하면 완료');

    const checkBox = document.createElement('span');
    checkBox.className = 'check-box';
    checkBox.textContent = todo.completed ? '✓' : '';

    const priorityKey = todo.priority || 'medium';
    const priorityBadge = document.createElement('span');
    priorityBadge.className = `priority-badge priority-${priorityKey}`;
    priorityBadge.textContent = PRIORITY_LABELS[priorityKey] || '보통';

    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = todo.text;

    contentDiv.appendChild(checkBox);
    contentDiv.appendChild(priorityBadge);
    contentDiv.appendChild(textSpan);

    contentDiv.addEventListener('click', () => {
      toggleTodo(todo.id);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '삭제';
    deleteBtn.setAttribute('data-tooltip', '이 할 일 삭제');

    deleteBtn.addEventListener('click', () => {
      deleteTodo(todo.id);
    });

    li.appendChild(contentDiv);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  });

  updateStatus();
}

// 개수 및 진행률 바 업데이트
function updateStatus() {
  const totalCount = todos.length;
  const completedCount = todos.filter((todo) => todo.completed).length;
  const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  statusBar.textContent = `전체 ${totalCount}개 · 완료 ${completedCount}개`;
  progressFill.style.width = `${percent}%`;
  progressText.textContent = `${percent}%`;
}

// 할 일 추가
function addTodo() {
  const text = todoInput.value.trim();
  if (text === '') {
    todoInput.focus();
    return;
  }

  todos.push({
    id: Date.now(),
    text: text,
    completed: false,
    priority: prioritySelect.value
  });

  saveTodos();
  todoInput.value = '';
  prioritySelect.value = 'medium';
  todoInput.focus();
  renderTodos();
}

// 완료 토글
function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  renderTodos();
}

// 개별 삭제
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  renderTodos();
}

// [추가] 전체 초기화
function clearAllTodos() {
  if (todos.length === 0) {
    alert('초기화할 할 일이 없습니다.');
    return;
  }

  const isConfirmed = confirm('모든 할 일을 삭제하고 초기화하시겠습니까?');
  if (!isConfirmed) {
    return;
  }

  todos = [];
  localStorage.removeItem('todos');
  renderTodos();
}

// 이벤트 등록
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keydown', (e) => {
  if (e.isComposing) return;
  if (e.key === 'Enter') {
    addTodo();
  }
});

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTodos();
  });
});

// [추가] 전체 초기화 버튼 클릭 이벤트
clearAllBtn.addEventListener('click', clearAllTodos);

// 초기 실행
setTodayDate();
loadTodos();
renderTodos();
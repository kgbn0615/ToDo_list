const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const statusBar = document.getElementById('status-bar');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const todayDateEl = document.getElementById('today-date');

// 오늘 날짜 자동 표시
function setTodayDate() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const date = now.getDate();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  todayDateEl.textContent = `${month}월 ${date}일 (${days[now.getDay()]})`;
}

// 초기 할 일 목록
let todos = [
  { id: 1, text: 'JavaScript 공부하기', completed: false },
  { id: 2, text: '과제 제출하기', completed: false }
];

// 리스트 렌더링
function renderTodos() {
  todoList.innerHTML = '';

  if (todos.length === 0) {
    const emptyLi = document.createElement('li');
    emptyLi.className = 'empty-message';
    emptyLi.textContent = '등록된 할 일이 없습니다. 위에서 할 일을 추가해 보세요!';
    todoList.appendChild(emptyLi);
    updateStatus();
    return;
  }

  todos.forEach((todo) => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;

    // 할 일 영역 (호버 시 '클릭하면 완료')
    const contentDiv = document.createElement('div');
    contentDiv.className = 'todo-content';
    contentDiv.setAttribute('data-tooltip', '클릭하면 완료');

    const checkBox = document.createElement('span');
    checkBox.className = 'check-box';
    checkBox.textContent = todo.completed ? '✓' : '';

    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = todo.text;

    contentDiv.appendChild(checkBox);
    contentDiv.appendChild(textSpan);

    contentDiv.addEventListener('click', () => {
      toggleTodo(todo.id);
    });

    // 삭제 버튼 (호버 시 '이 할 일 삭제')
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
    completed: false
  });

  todoInput.value = '';
  todoInput.focus();
  renderTodos();
}

// 완료 토글
function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  renderTodos();
}

// 삭제
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  renderTodos();
}

// 이벤트 등록 (한글 입력 시 중복 추가 방지 포함)
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keydown', (e) => {
  if (e.isComposing) return;
  if (e.key === 'Enter') {
    addTodo();
  }
});

// 초기 실행
setTodayDate();
renderTodos();
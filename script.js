document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // [필수 기능 A] 글자 수 계산기
  // ==========================================
  const charTextarea = document.getElementById("char-textarea");
  const charExcludeSpace = document.getElementById("char-exclude-space");
  const charResetBtn = document.getElementById("char-reset-btn");
  const charResult = document.getElementById("char-result");

  function updateCharCount() {
    const text = charTextarea.value;
    const isExclude = charExcludeSpace.checked;
    const count = isExclude ? text.replace(/\s/g, "").length : text.length;
    const modeText = isExclude ? "공백 제외" : "공백 포함";

    charResult.textContent = `총 ${count}자 (${modeText})`;
  }

  charTextarea.addEventListener("input", updateCharCount);
  charExcludeSpace.addEventListener("change", updateCharCount);

  charResetBtn.addEventListener("click", () => {
    charTextarea.value = "";
    charExcludeSpace.checked = false;
    charResult.textContent = "총 0자 (공백 포함)";
    charTextarea.focus();
  });

  // ==========================================
  // [필수 기능 B] D-day 계산기 (한국 시간 기준)
  // ==========================================
  const ddayNameInput = document.getElementById("dday-name-input");
  const ddayDateInput = document.getElementById("dday-date-input");
  const ddayCalcBtn = document.getElementById("dday-calc-btn");
  const ddayResetBtn = document.getElementById("dday-reset-btn");
  const ddayResult = document.getElementById("dday-result");

  function getKoreaTodayUTC() {
    const kstDateStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const [year, month, day] = kstDateStr.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  }

  function calculateDday() {
    const selectedDate = ddayDateInput.value;

    if (!selectedDate) {
      ddayResult.textContent = "목표 날짜를 먼저 선택해 주세요.";
      return;
    }

    const [targetYear, targetMonth, targetDay] = selectedDate.split("-").map(Number);
    const targetUTC = Date.UTC(targetYear, targetMonth - 1, targetDay);
    const todayUTC = getKoreaTodayUTC();

    const msPerDay = 1000 * 60 * 60 * 24;
    const diffDays = Math.round((targetUTC - todayUTC) / msPerDay);

    if (Number.isNaN(diffDays)) {
      ddayResult.textContent = "올바른 날짜 형식을 선택해 주세요.";
      return;
    }

    let ddayText = "";
    if (diffDays > 0) {
      ddayText = `D-${diffDays}`;
    } else if (diffDays === 0) {
      ddayText = "D-Day";
    } else {
      ddayText = `D+${Math.abs(diffDays)}`;
    }

    const eventName = ddayNameInput.value.trim();
    ddayResult.textContent = eventName ? `[${eventName}] ${ddayText}` : ddayText;
  }

  ddayDateInput.addEventListener("change", calculateDday);
  ddayCalcBtn.addEventListener("click", calculateDday);
  ddayNameInput.addEventListener("input", () => {
    if (ddayDateInput.value) {
      calculateDday();
    }
  });

  ddayResetBtn.addEventListener("click", () => {
    ddayNameInput.value = "";
    ddayDateInput.value = "";
    ddayResult.textContent = "목표 날짜를 선택해 주세요.";
  });

  // ==========================================
  // [필수 기능 C] 랜덤 순서 정하기
  // ==========================================
  const randomNamesTextarea = document.getElementById("random-names-textarea");
  const randomSortBtn = document.getElementById("random-sort-btn");
  const randomResult = document.getElementById("random-result");

  randomSortBtn.addEventListener("click", () => {
    const lines = randomNamesTextarea.value.split(/\r?\n/);
    const names = [];

    for (let i = 0; i < lines.length; i++) {
      const trimmedName = lines[i].trim();
      if (trimmedName !== "") {
        names.push(trimmedName);
      }
    }

    if (names.length === 0) {
      randomResult.textContent = "순서를 정할 이름을 한 줄에 한 명씩 입력해 주세요.";
      randomNamesTextarea.focus();
      return;
    }

    for (let i = names.length - 1; i > 0; i--) {
      const randomIndex = Math.floor(Math.random() * (i + 1));
      const temp = names[i];
      names[i] = names[randomIndex];
      names[randomIndex] = temp;
    }

    randomResult.innerHTML = "";
    for (let i = 0; i < names.length; i++) {
      const lineItem = document.createElement("div");
      lineItem.textContent = `${i + 1}. ${names[i]}`;
      randomResult.appendChild(lineItem);
    }
  });

  // ==========================================
  // [선택 기능 A] 팀 구성하기
  // ==========================================
  const teamMembersTextarea = document.getElementById("team-members-textarea");
  const teamModeRadios = document.querySelectorAll('input[name="team-mode"]');
  const teamNumberInput = document.getElementById("team-number-input");
  const teamBuildBtn = document.getElementById("team-build-btn");
  const teamResult = document.getElementById("team-result");

  for (const radio of teamModeRadios) {
    radio.addEventListener("change", () => {
      if (radio.value === "team-count") {
        teamNumberInput.placeholder = "나눌 팀 수 입력";
      } else {
        teamNumberInput.placeholder = "팀당 인원 수 입력";
      }
    });
  }

  teamBuildBtn.addEventListener("click", () => {
    const lines = teamMembersTextarea.value.split(/\r?\n/);
    const students = [];

    for (let i = 0; i < lines.length; i++) {
      const name = lines[i].trim();
      if (name !== "") {
        students.push(name);
      }
    }

    if (students.length === 0) {
      teamResult.innerHTML = '<p class="error-text">학생 이름을 한 줄에 한 명씩 입력해 주세요.</p>';
      teamMembersTextarea.focus();
      return;
    }

    const inputValue = Number(teamNumberInput.value);
    if (!Number.isInteger(inputValue) || inputValue < 1) {
      teamResult.innerHTML = '<p class="error-text">1 이상의 올바른 정수를 입력해 주세요.</p>';
      teamNumberInput.focus();
      return;
    }

    let selectedMode = "team-count";
    for (const radio of teamModeRadios) {
      if (radio.checked) {
        selectedMode = radio.value;
        break;
      }
    }

    let numTeams = 0;
    if (selectedMode === "team-count") {
      if (inputValue > students.length) {
        teamResult.innerHTML = '<p class="error-text">학생 수보다 많은 팀을 구성할 수 없습니다.</p>';
        return;
      }
      numTeams = inputValue;
    } else {
      if (inputValue > students.length) {
        teamResult.innerHTML = '<p class="error-text">팀당 인원이 전체 학생 수보다 많습니다.</p>';
        return;
      }
      numTeams = Math.ceil(students.length / inputValue);
    }

    const shuffled = [...students];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = temp;
    }

    const teams = Array.from({ length: numTeams }, () => []);
    for (let i = 0; i < shuffled.length; i++) {
      teams[i % numTeams].push(shuffled[i]);
    }

    teamResult.innerHTML = "";
    for (let i = 0; i < teams.length; i++) {
      const teamDiv = document.createElement("div");
      teamDiv.className = "team-group-item";
      teamDiv.textContent = `${i + 1}팀 (${teams[i].length}명): ${teams[i].join(", ")}`;
      teamResult.appendChild(teamDiv);
    }
  });

  // ==========================================
  // [선택 기능 B] 발표 시간 계산기
  // ==========================================
  const speechScriptTextarea = document.getElementById("speech-script-textarea");
  const speechSpeedSelect = document.getElementById("speech-speed-select");
  const speechResult = document.getElementById("speech-result");

  function updateSpeechTime() {
    const textWithoutSpaces = speechScriptTextarea.value.replace(/\s/g, "");
    const charCount = textWithoutSpaces.length;
    const charsPerMinute = Number(speechSpeedSelect.value);

    const totalSeconds = Math.round((charCount / charsPerMinute) * 60);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    speechResult.innerHTML = `
      <div>예상 소요 시간: <strong>${minutes}분 ${seconds}초</strong> (공백 제외 ${charCount}자)</div>
      <p class="result-note">※ 예상치이며 실제 발표 시간과 다를 수 있습니다.</p>
    `;
  }

  speechScriptTextarea.addEventListener("input", updateSpeechTime);
  speechSpeedSelect.addEventListener("change", updateSpeechTime);

  // ==========================================
  // [선택 기능 C] 스톱워치
  // ==========================================
  const stopwatchDisplay = document.getElementById("stopwatch-display");
  const stopwatchStartBtn = document.getElementById("stopwatch-start-btn");
  const stopwatchStopBtn = document.getElementById("stopwatch-stop-btn");
  const stopwatchResetBtn = document.getElementById("stopwatch-reset-btn");

  let elapsedSeconds = 0;
  let stopwatchTimerId = null;

  function renderStopwatch() {
    const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
    const seconds = String(elapsedSeconds % 60).padStart(2, "0");
    stopwatchDisplay.textContent = `${minutes}:${seconds}`;
  }

  stopwatchStartBtn.addEventListener("click", () => {
    if (stopwatchTimerId !== null) {
      return;
    }

    stopwatchTimerId = setInterval(() => {
      elapsedSeconds += 1;
      renderStopwatch();
    }, 1000);
  });

  stopwatchStopBtn.addEventListener("click", () => {
    if (stopwatchTimerId !== null) {
      clearInterval(stopwatchTimerId);
      stopwatchTimerId = null;
    }
  });

  stopwatchResetBtn.addEventListener("click", () => {
    if (stopwatchTimerId !== null) {
      clearInterval(stopwatchTimerId);
      stopwatchTimerId = null;
    }
    elapsedSeconds = 0;
    renderStopwatch();
  });

  // ==========================================
  // [선택 기능 D] BMI 계산기
  // ==========================================
  const bmiHeightInput = document.getElementById("bmi-height-input");
  const bmiWeightInput = document.getElementById("bmi-weight-input");
  const bmiCalcBtn = document.getElementById("bmi-calc-btn");
  const bmiResult = document.getElementById("bmi-result");

  bmiCalcBtn.addEventListener("click", () => {
    const heightCm = Number(bmiHeightInput.value);
    const weightKg = Number(bmiWeightInput.value);

    if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
      bmiResult.innerHTML = `
        <div class="error-text">키(cm)와 체중(kg)을 0보다 큰 숫자로 올바르게 입력해 주세요.</div>
        <p class="result-note">※ BMI는 참고용 지표이며 건강 진단이 아닙니다.</p>
      `;
      return;
    }

    if (heightCm < 50 || heightCm > 300 || weightKg < 10 || weightKg > 500) {
      bmiResult.innerHTML = `
        <div class="error-text">유효한 범위의 키(50~300cm)와 체중(10~500kg)을 입력해 주세요.</div>
        <p class="result-note">※ BMI는 참고용 지표이며 건강 진단이 아닙니다.</p>
      `;
      return;
    }

    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);
    const roundedBmi = bmi.toFixed(1);

    let category = "";
    if (bmi < 18.5) {
      category = "저체중";
    } else if (bmi < 23.0) {
      category = "정상";
    } else if (bmi < 25.0) {
      category = "비만 전단계";
    } else if (bmi < 30.0) {
      category = "1단계 비만";
    } else if (bmi < 35.0) {
      category = "2단계 비만";
    } else {
      category = "3단계 비만";
    }

    bmiResult.innerHTML = `
      <div>BMI: <strong>${roundedBmi}</strong> (${category})</div>
      <p class="result-note">※ BMI는 참고용 지표이며 건강 진단이 아닙니다.</p>
    `;
  });

  // ==========================================
  // [선택 기능 E] 준비물 체크리스트
  // ==========================================
  const checklistItemInput = document.getElementById("checklist-item-input");
  const checklistAddBtn = document.getElementById("checklist-add-btn");
  const checklistSummary = document.getElementById("checklist-summary");
  const checklistList = document.getElementById("checklist-list");

  function updateChecklistSummary() {
    const totalCount = checklistList.querySelectorAll(".checklist-item").length;
    const completedCount = checklistList.querySelectorAll(".checklist-item.completed").length;
    checklistSummary.textContent = `전체 ${totalCount}개 / 완료 ${completedCount}개`;
  }

  function createChecklistItem(itemText) {
    const li = document.createElement("li");
    li.className = "checklist-item";

    const label = document.createElement("label");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    const span = document.createElement("span");
    span.className = "checklist-text";
    span.textContent = itemText;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "checklist-delete-btn";
    deleteBtn.textContent = "삭제";

    checkbox.addEventListener("change", () => {
      li.classList.toggle("completed", checkbox.checked);
      updateChecklistSummary();
    });

    deleteBtn.addEventListener("click", () => {
      li.remove();
      updateChecklistSummary();
    });

    label.append(checkbox, span);
    li.append(label, deleteBtn);
    checklistList.append(li);
    updateChecklistSummary();
  }

  function addChecklistItem() {
    const value = checklistItemInput.value.trim();
    if (value === "") {
      checklistItemInput.focus();
      return;
    }

    createChecklistItem(value);
    checklistItemInput.value = "";
    checklistItemInput.focus();
  }

  checklistAddBtn.addEventListener("click", addChecklistItem);

  checklistItemInput.addEventListener("keydown", (event) => {
    if (event.isComposing) {
      return;
    }
    if (event.key === "Enter") {
      addChecklistItem();
    }
  });

  // 기본 준비물 초기 등록
  const defaultItems = ["노트북 및 충전기", "학생증 / 지갑", "전공 교재 및 필기구"];
  for (const item of defaultItems) {
    createChecklistItem(item);
  }
});
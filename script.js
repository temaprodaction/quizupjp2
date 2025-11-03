// STAŁA: Czas na odpowiedź w sekundach
const TIME_PER_QUESTION = 30; 

// Zmienne globalne, powiązane z elementami HTML
const nextButton = document.getElementById('next-btn');
const prevButton = document.getElementById('prev-btn'); // NOWA ZMIENNA
const questionContainerElement = document.getElementById('question-container');
const questionElement = document.getElementById('question');
const answerButtonsElement = document.getElementById('answer-buttons');
const resultContainer = document.getElementById('result-container');
const finalScoreElement = document.getElementById('final-score');
const restartButton = document.getElementById('restart-btn');
const quizBox = document.getElementById('quiz-box');

// ZMIENNE dla postępu, informacji zwrotnej i NOWYCH ELEMENTÓW
const progressText = document.getElementById('progress-text');
const feedbackEmoji = document.getElementById('feedback-emoji');
const timerContainer = document.getElementById('timer-container');
const timeLeftElement = document.getElementById('time-left');
const welcomeScreen = document.getElementById('welcome-screen'); 
const controls = document.getElementById('controls'); // Element do pokazywania przycisków nawigacyjnych

// ZMIENNE dla przycisków trybu
const examModeButton = document.getElementById('exam-mode-btn'); 
const studyModeButton = document.getElementById('study-mode-btn'); 

let shuffledQuestions, currentQuestionIndex;
let score = 0;
let timer; 
let timeLeft; 
let currentQuizMode = 'exam'; 

// NOWY ZESTAW DANYCH: Tablica do przechowywania odpowiedzi użytkownika
let userAnswers = []; 

// Lista 20 pytań o druku 3D (Bez zmian)
const questions = [
    {
        question: 'Która technologia druku 3D polega na topieniu i ekstruzji termoplastycznego filamentu?',
        answers: [
            { text: 'Stereolitografia (SLA)', correct: false },
            { text: 'Modelowanie osadzaniem stopionym (FDM)', correct: true },
            { text: 'Selektywne spiekanie laserowe (SLS)', correct: false },
            { text: 'Cyfrowe przetwarzanie światła (DLP)', correct: false }
        ]
    },
    {
        question: 'Jaki materiał jest najczęściej używany w domowych drukarkach 3D typu FDM ze względu na jego biodegradowalność?',
        answers: [
            { text: 'ABS', correct: false },
            { text: 'Nylon', correct: false },
            { text: 'PLA (Kwas Polimlekowy)', correct: true },
            { text: 'PETG', correct: false }
        ]
    },
    {
        question: 'Jaka jednostka miary jest najczęściej używana do określania grubości warstwy w druku 3D?',
        answers: [
            { text: 'Kilometry', correct: false },
            { text: 'Centymetry', correct: false },
            { text: 'Mikrony (µm)', correct: true },
            { text: 'Metry', correct: false }
        ]
    },
    {
        question: 'Czym są "wsporniki" (supporty) w druku 3D?',
        answers: [
            { text: 'Elementy grzewcze drukarki', correct: false },
            { text: 'Tymczasowe konstrukcje podtrzymujące zwisające części modelu', correct: true },
            { text: 'Ozdobne podstawki pod model', correct: false },
            { text: 'Ulepszone dysze drukujące', correct: false }
        ]
    },
    {
        question: 'Która technologia wykorzystuje światło UV do utwardzania żywicy w celu utworzenia obiektu?',
        answers: [
            { text: 'FDM', correct: false },
            { text: 'SLS', correct: false },
            { text: 'SLA/DLP', correct: true },
            { text: 'Binder Jetting', correct: false }
        ]
    },
    {
        question: 'Czym jest "raft" w kontekście druku 3D?',
        answers: [
            { text: 'Funkcja automatycznego poziomowania stołu', correct: false },
            { text: 'Gruba podstawa z siatki, tworzona na stole roboczym w celu zwiększenia przyczepności', correct: true },
            { text: 'Rodzaj wypełnienia wewnątrz modelu', correct: false },
            { text: 'Nazwa oprogramowania do cięcia (slicera)', correct: false }
        ]
    },
    {
        question: 'Jaka jest główna zaleta stosowania technologii druku SLS (Selektywne Spiekanie Laserowe)?',
        answers: [
            { text: 'Niska cena filamentu', correct: false },
            { text: 'Możliwość drukowania z kolorowej żywicy', correct: false },
            { text: 'Brak konieczności używania wsporników (supportów) dla większości geometrii', correct: true },
            { text: 'Bardzo szybki czas druku małych modeli', correct: false }
        ]
    },
    {
        question: 'Który z parametrów ma największy wpływ na wytrzymałość mechaniczną wydruku?',
        answers: [
            { text: 'Temperatura otoczenia', correct: false },
            { text: 'Kolor użytego filamentu', correct: false },
            { text: 'Procent wypełnienia (Infill)', correct: true },
            { text: 'Szybkość wentylatora chłodzącego', correct: false }
        ]
    },
    {
        question: 'Jaki jest powszechny problem w druku FDM, który powoduje, że narożniki modelu wyginają się do góry i odrywają od stołu?',
        answers: [
            { text: 'Overhang', correct: false },
            { text: 'Stringing (nitkowanie)', correct: false },
            { text: 'Warping (wyginanie)', correct: true },
            { text: 'Z-banding', correct: false }
        ]
    },
    {
        question: 'Jaki skrót opisuje oprogramowanie, które przekształca model 3D (STL/OBJ) na instrukcje G-code dla drukarki?',
        answers: [
            { text: 'CAD', correct: false },
            { text: 'CAM', correct: false },
            { text: 'Slicer (Program do cięcia)', correct: true },
            { text: 'ERP', correct: false }
        ]
    },
    {
        question: 'G-code to język programowania używany przez drukarki 3D do...',
        answers: [
            { text: 'Definiowania kształtu modelu', correct: false },
            { text: 'Sterowania ruchami głowicy, stołu i temperaturą', correct: true },
            { text: 'Projektowania interfejsu użytkownika', correct: false },
            { text: 'Kompresowania plików modelu', correct: false }
        ]
    },
    {
        question: 'Co oznacza termin "Hotend" w drukarce FDM?',
        answers: [
            { text: 'Silnik sterujący stołem roboczym', correct: false },
            { text: 'Część drukarki odpowiedzialna za chłodzenie modelu', correct: false },
            { text: 'Zespół grzewczy topiący filament', correct: true },
            { text: 'Pojemnik na żywicę', correct: false }
        ]
    },
    {
        question: 'Która z poniższych technologii jest najczęściej używana do drukowania w metalu?',
        answers: [
            { text: 'SLA (Stereolitografia)', correct: false },
            { text: 'EBM (Topienie wiązką elektronów)', correct: true },
            { text: 'FDM (Modelowanie osadzaniem stopionym)', correct: false },
            { text: 'DLP (Cyfrowe przetwarzanie światła)', correct: false }
        ]
    },
    {
        question: 'Jaka jest rola wentylatora chłodzącego w ekstruderze (część, która podaje filament do Hotendu)?',
        answers: [
            { text: 'Chłodzenie wydruku', correct: false },
            { text: 'Chłodzenie Hotendu w celu zapobiegania zatykaniu się filamentu przed strefą topnienia (Heat Creep)', correct: true },
            { text: 'Wytwarzanie podciśnienia', correct: false },
            { text: 'Chłodzenie płyty głównej drukarki', correct: false }
        ]
    },
    {
        question: 'Jaki jest najbardziej charakterystyczny element wydruku z żywicy w technologii SLA, który wymaga post-processingu?',
        answers: [
            { text: 'Zbyt duża waga modelu', correct: false },
            { text: 'Niepożądane nitkowanie (Stringing)', correct: false },
            { text: 'Konieczność mycia w alkoholu izopropylowym i utwardzania promieniami UV', correct: true },
            { text: 'Brak wypełnienia wewnątrz modelu', correct: false }
        ]
    },
    {
        question: 'Termin "duet" w kontekście druku 3D może odnosić się do...',
        answers: [
            { text: 'Dwóch filamentów jednocześnie', correct: false },
            { text: 'Dwugłowicowej drukarki', correct: false },
            { text: 'Popularnego rodzaju zaawansowanej płyty głównej (elektroniki)', correct: true },
            { text: 'Metody kalibracji stołu', correct: false }
        ]
    },
    {
        question: 'Który z tych materiałów termoplastycznych jest znany z wysokiej wytrzymałości i stosowany w inżynierii oraz przemyśle motoryzacyjnym?',
        answers: [
            { text: 'Guma', correct: false },
            { text: 'PAPI (Papier)', correct: false },
            { text: 'PEEK (Polieteroeteroketon)', correct: true },
            { text: 'Węgiel', correct: false }
        ]
    },
    {
        question: 'Jaki typ pliku jest standardowym formatem do wymiany modeli między oprogramowaniem CAD a slicerami?',
        answers: [
            { text: 'DOCX', correct: false },
            { text: 'PDF', correct: false },
            { text: 'STL', correct: true },
            { text: 'MP4', correct: false }
        ]
    },
    {
        question: 'Czym jest "rezolucja osi Z" w druku 3D?',
        answers: [
            { text: 'Dokładność ruchów stołu w poziomie', correct: false },
            { text: 'Najmniejsza możliwa grubość warstwy, jaką może wydrukować maszyna', correct: true },
            { text: 'Maksymalna wysokość wydruku', correct: false },
            { text: 'Liczba pikseli w wyświetlaczu DLP', correct: false }
        ]
    },
    {
        question: 'Co jest głównym celem procesu "bed leveling" (poziomowania stołu)?',
        answers: [
            { text: 'Utrzymanie stałej temperatury hotendu', correct: false },
            { text: 'Zapewnienie równomiernego przywierania pierwszej warstwy do stołu roboczego', correct: true },
            { text: 'Automatyczne zdejmowanie wydruku', correct: false },
            { text: 'Chłodzenie filamentu po wydruku', correct: false }
        ]
    }
];

// Listenery zdarzeń
examModeButton.addEventListener('click', () => startGame('exam'));
studyModeButton.addEventListener('click', () => startGame('study'));
nextButton.addEventListener('click', () => {
    stopTimer(); 
    currentQuestionIndex++;
    setNextQuestion();
});
// NOWY LISTENER: Obsługa powrotu do poprzedniego pytania
prevButton.addEventListener('click', goToPreviousQuestion); 
restartButton.addEventListener('click', () => {
    resultContainer.classList.add('hide');
    welcomeScreen.classList.remove('hide');
    // Wyczyść stan pytań, aby resetować quiz poprawnie
    userAnswers = []; 
    score = 0;
});


// --- Funkcje Timera (bez zmian) ---
function startTimer() {
    // ... (kod startTimer bez zmian)
    timeLeft = TIME_PER_QUESTION;
    timeLeftElement.innerText = timeLeft;
    timerContainer.classList.remove('hide');
    progressText.classList.remove('hide');
    
    timer = setInterval(() => {
        timeLeft--;
        timeLeftElement.innerText = timeLeft;

        if (timeLeft <= 5) {
            timeLeftElement.style.color = 'red'; 
        } else {
            timeLeftElement.style.color = 'inherit';
        }

        if (timeLeft <= 0) {
            handleTimeout();
        }
    }, 1000); 
}

function stopTimer() {
    clearInterval(timer);
    timerContainer.classList.add('hide');
    timeLeftElement.style.color = 'inherit';
}

function handleTimeout() {
    stopTimer();
    
    // Zapisujemy odpowiedź jako -1 (brak)
    userAnswers[shuffledQuestions[currentQuestionIndex].id] = -1;

    Array.from(answerButtonsElement.children).forEach(button => {
        setStatusClass(button, button.dataset.correct);
        button.removeEventListener('click', selectAnswer); 
    });

    feedbackEmoji.innerText = '⏳'; 

    if (shuffledQuestions.length > currentQuestionIndex + 1) {
        nextButton.classList.remove('hide');
    } else {
        setTimeout(endQuiz, 1500); 
    }
}

// --- Funkcje Nawigacji i Quizu ---

function goToPreviousQuestion() {
    if (currentQuestionIndex > 0) {
        // Musimy zresetować wynik, ponieważ cofamy się i potencjalnie zmieniamy odpowiedź
        recalculateScore(shuffledQuestions[currentQuestionIndex].id, true);
        
        currentQuestionIndex--;
        setNextQuestion();
    }
}

function startGame(mode) {
    score = 0;
    userAnswers = []; // Resetowanie odpowiedzi na start
    currentQuizMode = mode; 
    
    // 1. Dodajemy unikalne ID do pytań (dla śledzenia odpowiedzi w tablicy)
    const questionsWithIds = questions.map((q, index) => ({ ...q, id: index }));

    if (currentQuizMode === 'study') {
        shuffledQuestions = questionsWithIds; 
    } else {
        // Tryb Egzaminu: losowanie, a także blokowanie przycisku "Poprzednie"
        shuffledQuestions = questionsWithIds.sort(() => Math.random() - .5);
    }
    
    welcomeScreen.classList.add('hide'); 
    quizBox.classList.remove('hide');
    controls.classList.remove('hide'); // Pokazujemy kontrole (Next/Prev)

    currentQuestionIndex = 0;
    questionContainerElement.classList.remove('hide');
    setNextQuestion();
}

function setNextQuestion() {
    resetState();
    
    // Pokazywanie lub ukrywanie przycisku "Poprzednie Pytanie"
    if (currentQuizMode === 'study' && currentQuestionIndex > 0) {
        prevButton.classList.remove('hide');
    } else {
        prevButton.classList.add('hide');
    }

    if (currentQuestionIndex < questions.length) {
        progressText.innerText = `Pytanie ${currentQuestionIndex + 1} z ${questions.length}`;
        showQuestion(shuffledQuestions[currentQuestionIndex]);
        startTimer(); 
    } else {
        endQuiz();
    }
}

function showQuestion(question) {
    questionElement.innerText = question.question;
    
    question.answers.forEach((answer, index) => {
        const button = document.createElement('button');
        button.innerText = answer.text;
        button.classList.add('btn');
        if (answer.correct) {
            button.dataset.correct = answer.correct;
        }
        button.dataset.index = index; // Zapisujemy indeks odpowiedzi
        button.addEventListener('click', selectAnswer);
        answerButtonsElement.appendChild(button);
        
        // Odtworzenie stanu, jeśli użytkownik już odpowiedział na to pytanie
        const savedAnswerIndex = userAnswers[question.id];
        if (savedAnswerIndex !== undefined) {
            if (parseInt(button.dataset.index) === savedAnswerIndex) {
                 // WSKAZANIE POPRZEDNIEJ ODPOWIEDZI
                 selectAnswer(null, button); // Wymuszamy zaznaczenie bez zatrzymywania timera i liczenia punktów
            } else if (savedAnswerIndex === -1 && index === 0) {
                 // WSKAZANIE, ŻE SKOŃCZYŁ SIĘ CZAS
                 feedbackEmoji.innerText = '⏳';
            } else if (savedAnswerIndex !== -1) {
                // Poprawne oznaczenie poprawnych/niepoprawnych odpowiedzi
                setStatusClass(button, button.dataset.correct);
            }
        }
    });
    
    // Jeśli pytanie zostało już wcześniej zaznaczone, wyłączamy klikanie i pokazujemy nawigację
    if (userAnswers[question.id] !== undefined) {
        Array.from(answerButtonsElement.children).forEach(button => {
            button.removeEventListener('click', selectAnswer);
        });
        stopTimer();
        if (currentQuestionIndex < questions.length - 1) {
            nextButton.classList.remove('hide');
        }
    }
}

function resetState() {
    clearStatusClass(document.body);
    nextButton.classList.add('hide');
    feedbackEmoji.innerText = ''; 
    while (answerButtonsElement.firstChild) {
        answerButtonsElement.removeChild(answerButtonsElement.firstChild);
    }
}

function recalculateScore(questionId, removePrevious) {
    let oldScore = 0;
    // Znajdujemy poprzednio wybraną odpowiedź
    const prevAnswerIndex = userAnswers[questionId];
    
    if (prevAnswerIndex !== undefined && prevAnswerIndex !== -1) {
        const currentQuestion = shuffledQuestions.find(q => q.id === questionId);
        if (currentQuestion.answers[prevAnswerIndex].correct) {
            oldScore = 1;
        }
    }

    if (removePrevious) {
        // Cofanie się: Usuń punkt, jeśli był, i usuń zapis odpowiedzi
        score -= oldScore;
        userAnswers[questionId] = undefined;
    } else {
        // Aktualizacja: Nowy wynik jest liczony w selectAnswer
        score -= oldScore; // Odejmujemy stary wynik, a nowy dodamy zaraz
    }
}


function selectAnswer(e, buttonOverride) {
    const selectedButton = buttonOverride || e.target;
    const selectedAnswerIndex = parseInt(selectedButton.dataset.index);
    const correct = selectedButton.dataset.correct;
    
    const questionId = shuffledQuestions[currentQuestionIndex].id;
    
    // Jeśli użytkownik już odpowiedział, cofamy się do trybu "odpowiedziany"
    if (userAnswers[questionId] !== undefined && e !== null) {
        recalculateScore(questionId, false); // Odejmujemy stary wynik
    }

    // Zapisanie odpowiedzi użytkownika
    userAnswers[questionId] = selectedAnswerIndex;

    if (e !== null) stopTimer(); // Stop timera tylko przy kliknięciu, nie przy odtwarzaniu stanu

    if (correct) {
        score++;
        feedbackEmoji.innerText = '😊'; 
    } else {
        feedbackEmoji.innerText = '😔'; 
    }

    // Blokowanie dalszych kliknięć i oznaczenie statusu
    Array.from(answerButtonsElement.children).forEach(button => {
        setStatusClass(button, button.dataset.correct);
        button.removeEventListener('click', selectAnswer);
    });
    
    // Zaznaczamy kliknięty przycisk (wizualnie)
    selectedButton.classList.add('selected');

    if (shuffledQuestions.length > currentQuestionIndex + 1) {
        nextButton.classList.remove('hide');
    } else {
        if (e !== null) setTimeout(endQuiz, 1500); 
    }
}

function setStatusClass(element, correct) {
    clearStatusClass(element);
    if (correct) {
        element.classList.add('correct');
    } else {
        element.classList.add('incorrect');
    }
}

function clearStatusClass(element) {
    element.classList.remove('correct');
    element.classList.remove('incorrect');
    element.classList.remove('selected');
}

function endQuiz() {
    stopTimer(); 
    questionContainerElement.classList.add('hide');
    nextButton.classList.add('hide');
    controls.classList.add('hide'); // Ukrywamy przyciski nawigacyjne
    quizBox.classList.add('hide');
    progressText.classList.add('hide'); 
    
    finalScoreElement.innerText = `${score} na ${questions.length}`; 
    resultContainer.classList.remove('hide');
}
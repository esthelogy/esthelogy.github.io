/**
 * AIVI personality reading
 * Each card is an archetype. Answers weight how strongly you align with it.
 * yes = +1, absolutely = +2, unsure = 0, no = -1
 * The highest-scoring archetype becomes your result.
 */
(function () {
    const ANSWER_WEIGHTS = {
        yes: 1,
        absolutely: 2,
        unsure: 0,
        no: -1
    };

    const ANSWER_LABELS = {
        yes: 'Yes',
        absolutely: 'Absolutely',
        unsure: "I don't know",
        no: 'No'
    };

    const CARDS = [
        {
            id: 1,
            image: 'img/samplecard1.png',
            name: 'The Just',
            tagline: 'You weigh truth before you act.',
            description:
                'Fairness and clear principles guide you. You notice when things are off-balance and feel responsible for setting them right—without needing the spotlight.'
        },
        {
            id: 2,
            image: 'img/samplecard2.png',
            name: 'The Radiant',
            tagline: 'People feel steadier when you are near.',
            description:
                'You lift rooms. Warmth, generosity, and a quiet sense of purpose draw others in. Your gift is making belonging feel possible.'
        },
        {
            id: 3,
            image: 'img/samplecard3.png',
            name: 'The Achiever',
            tagline: 'You turn ambition into something tangible.',
            description:
                'Goals energize you. You thrive where craft meets recognition, and you are willing to put in the work so the win is earned—not borrowed.'
        },
        {
            id: 4,
            image: 'img/samplecard4.png',
            name: 'The Creator',
            tagline: 'You see worlds before they exist.',
            description:
                'Imagination is your native language. You process life by making—images, stories, systems—and you trust the quiet hours of focused craft.'
        },
        {
            id: 5,
            image: 'img/samplecard5.png',
            name: 'The Scholar',
            tagline: 'Curiosity is how you care.',
            description:
                'You dig deeper than the headline. Patterns, evidence, and careful questions matter to you. Understanding is how you feel safe enough to move.'
        },
        {
            id: 6,
            image: 'img/samplecard6.png',
            name: 'The Guardian',
            tagline: 'Loyalty is your quiet power.',
            description:
                'You protect what you love. Steadfast, vigilant, and hard to shake, you show up when it counts—and people remember that.'
        },
        {
            id: 7,
            image: 'img/samplecard7.png',
            name: 'The Wanderer',
            tagline: 'The map is never finished for you.',
            description:
                'Discovery keeps you alive. New horizons, odd paths, and unfinished questions pull you forward more than comfort ever could.'
        },
        {
            id: 8,
            image: 'img/samplecard8.png',
            name: 'The Commander',
            tagline: 'Others look to you when the path blurs.',
            description:
                'You carry direction. Under pressure you organize people, hold the standard, and move first—so the group can move with you.'
        },
        {
            id: 9,
            image: 'img/samplecard9.png',
            name: 'The Harmonizer',
            tagline: 'You restore calm where conflict gathers.',
            description:
                'Peace is not passivity for you—it is practice. You sense tension early and work to bring people, and yourself, back into balance.'
        }
    ];

    const SWIPE_THRESHOLD = 48;
    const ANIMATION_MS = 600;

    document.addEventListener('DOMContentLoaded', function () {
        initMenu();

        const questionCard = document.getElementById('questionCard');
        if (!questionCard) {
            return;
        }

        initQuiz(questionCard);
    });

    function initMenu() {
        const menuIcon = document.querySelector('.menu-icon');
        const menuContent = document.querySelector('.menu-content');
        if (!menuIcon || !menuContent) {
            return;
        }

        menuIcon.addEventListener('click', function () {
            const isOpen = menuContent.classList.toggle('show');
            menuContent.hidden = !isOpen;
            menuIcon.setAttribute('aria-expanded', String(isOpen));
        });
    }

    function initQuiz(questionCard) {
        const quizView = document.getElementById('quizView');
        const resultView = document.getElementById('resultView');
        const progressLabel = document.getElementById('progressLabel');
        const progressBar = document.getElementById('progressBar');
        const retakeButton = document.getElementById('retakeButton');

        let currentIndex = 0;
        const answers = [];
        let startX = 0;
        let startY = 0;
        let isDragging = false;
        let isAnimating = false;

        function preloadImage(src) {
            const img = new Image();
            img.src = src;
        }

        function updateProgress() {
            const total = CARDS.length;
            const shown = Math.min(currentIndex + 1, total);
            progressLabel.textContent = 'Card ' + shown + ' of ' + total;
            progressBar.style.width = ((currentIndex / total) * 100) + '%';
        }

        function showCard() {
            const card = CARDS[currentIndex];
            questionCard.style.backgroundImage = 'url("' + card.image + '")';
            questionCard.className = 'question-card';
            questionCard.textContent = '';
            questionCard.setAttribute('aria-label', 'Card ' + (currentIndex + 1) + ' of ' + CARDS.length);
            updateProgress();

            if (currentIndex + 1 < CARDS.length) {
                preloadImage(CARDS[currentIndex + 1].image);
            }
            if (currentIndex + 2 < CARDS.length) {
                preloadImage(CARDS[currentIndex + 2].image);
            }
        }

        function setButtonsDisabled(disabled) {
            ['button-x', 'button-o', 'button-star', 'button-qmark'].forEach(function (id) {
                const el = document.getElementById(id);
                if (el) {
                    el.disabled = disabled;
                }
            });
        }

        function applyAnswer(answerKey) {
            if (isAnimating || currentIndex >= CARDS.length) {
                return;
            }

            isAnimating = true;
            setButtonsDisabled(true);

            const swipeClass = {
                yes: 'swipe-right',
                no: 'swipe-left',
                absolutely: 'swipe-up',
                unsure: 'swipe-down'
            }[answerKey];

            questionCard.classList.add(swipeClass);
            questionCard.textContent = ANSWER_LABELS[answerKey];
            answers.push({ cardId: CARDS[currentIndex].id, answer: answerKey });

            setTimeout(function () {
                currentIndex += 1;
                isAnimating = false;
                setButtonsDisabled(false);

                if (currentIndex >= CARDS.length) {
                    progressBar.style.width = '100%';
                    showResults(answers);
                } else {
                    showCard();
                }
            }, ANIMATION_MS);
        }

        function scoreAnswers(recorded) {
            const scores = CARDS.map(function (card) {
                const entry = recorded.find(function (a) {
                    return a.cardId === card.id;
                });
                const answer = entry ? entry.answer : 'unsure';
                return {
                    card: card,
                    answer: answer,
                    score: ANSWER_WEIGHTS[answer]
                };
            });

            scores.sort(function (a, b) {
                if (b.score !== a.score) {
                    return b.score - a.score;
                }
                // Prefer stronger affirmation on ties
                const strength = { absolutely: 3, yes: 2, unsure: 1, no: 0 };
                return strength[b.answer] - strength[a.answer];
            });

            return scores;
        }

        function showResults(recorded) {
            const ranked = scoreAnswers(recorded);
            const top = ranked[0];

            quizView.hidden = true;
            resultView.hidden = false;

            document.getElementById('resultTitle').textContent = top.card.name;
            document.getElementById('resultTagline').textContent = top.card.tagline;
            document.getElementById('resultDescription').textContent = top.card.description;
            document.getElementById('resultCardPreview').style.backgroundImage =
                'url("' + top.card.image + '")';

            const traitList = document.getElementById('traitList');
            traitList.innerHTML = '';

            ranked.forEach(function (item) {
                const row = document.createElement('div');
                row.className = 'trait-row';

                const name = document.createElement('span');
                name.className = 'trait-name';
                name.textContent = item.card.name;

                const response = document.createElement('span');
                response.className = 'trait-response trait-' + item.answer;
                response.textContent = ANSWER_LABELS[item.answer];

                const meter = document.createElement('div');
                meter.className = 'trait-meter';
                const fill = document.createElement('div');
                fill.className = 'trait-fill';
                // Map -1..2 → 0..100 for a simple bar
                const pct = ((item.score + 1) / 3) * 100;
                fill.style.width = Math.max(8, pct) + '%';
                meter.appendChild(fill);

                row.appendChild(name);
                row.appendChild(response);
                row.appendChild(meter);
                traitList.appendChild(row);
            });

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function resetQuiz() {
            answers.length = 0;
            currentIndex = 0;
            isAnimating = false;
            setButtonsDisabled(false);
            resultView.hidden = true;
            quizView.hidden = false;
            showCard();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function handleGesture(endX, endY) {
            const deltaX = endX - startX;
            const deltaY = endY - startY;

            if (Math.abs(deltaX) < SWIPE_THRESHOLD && Math.abs(deltaY) < SWIPE_THRESHOLD) {
                return;
            }

            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                applyAnswer(deltaX > 0 ? 'yes' : 'no');
            } else {
                applyAnswer(deltaY > 0 ? 'unsure' : 'absolutely');
            }
        }

        questionCard.addEventListener('touchstart', function (e) {
            if (isAnimating) {
                return;
            }
            startX = e.changedTouches[0].screenX;
            startY = e.changedTouches[0].screenY;
        }, { passive: true });

        questionCard.addEventListener('touchend', function (e) {
            if (isAnimating) {
                return;
            }
            handleGesture(e.changedTouches[0].screenX, e.changedTouches[0].screenY);
        }, { passive: true });

        questionCard.addEventListener('mousedown', function (e) {
            if (isAnimating) {
                return;
            }
            startX = e.screenX;
            startY = e.screenY;
            isDragging = true;
        });

        document.addEventListener('mouseup', function (e) {
            if (!isDragging) {
                return;
            }
            isDragging = false;
            handleGesture(e.screenX, e.screenY);
        });

        document.getElementById('button-x').addEventListener('click', function () {
            applyAnswer('no');
        });
        document.getElementById('button-o').addEventListener('click', function () {
            applyAnswer('yes');
        });
        document.getElementById('button-star').addEventListener('click', function () {
            applyAnswer('absolutely');
        });
        document.getElementById('button-qmark').addEventListener('click', function () {
            applyAnswer('unsure');
        });

        retakeButton.addEventListener('click', resetQuiz);

        showCard();
    }
})();

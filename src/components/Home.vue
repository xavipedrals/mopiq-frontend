<template>
  <div class="landing" :class="{ 'is-dark': currentTheme === 'dark' }">
    <header class="landing-nav">
      <div class="wrap">
        <a class="brand" href="#top">
          <img src="/logo-small.svg" alt="Mopiq">
          <span>Mopiq</span>
        </a>
        <nav class="nav-links" aria-label="Sections">
          <a href="#features">Features</a>
          <a href="#devices">Devices</a>
          <a href="#goals">Goals</a>
          <a href="#reviews">Reviews</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div class="nav-actions">
          <LanguagePicker compact />
          <span class="theme-wrap">
            <button
              class="theme-btn"
              type="button"
              :aria-label="currentTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
              @click="toggleTheme"
            >
              <span></span>
            </button>
          </span>
          <button type="button" class="lbtn sm" @click="openLogin">{{ $t('common.signIn') }}</button>
          <a class="lbtn sm blue" href="#download">{{ $t('common.getTheApp') }}</a>
        </div>
      </div>
    </header>

    <main id="top">
      <section class="wrap hero">
        <div>
          <span class="works">
            <span class="icons" aria-hidden="true">
              <i class="ic" v-html="iconSvg('iphone')"></i>
              <i class="ic" v-html="iconSvg('ipad')"></i>
              <i class="ic" v-html="iconSvg('mac')"></i>
              <i class="ic" v-html="iconSvg('android')"></i>
              <i class="ic" v-html="iconSvg('web')"></i>
            </span>
            On iPhone, iPad, Mac, Android &amp; web
          </span>
          <h1 v-if="$i18n.locale === 'en'">
            Remember <span class="hl">everything</span> you study
          </h1>
          <h1 v-else>
            {{ $t('home.titleBefore') }} <span class="hl">{{ $t('home.titleMark') }}</span>
          </h1>
          <p class="lede">
            Make flashcards in seconds with AI or by hand, then let spaced repetition bring each one back right before you forget.
          </p>
          <div class="stores">
            <a
              class="store-badge"
              :href="storeUrl"
              target="_blank"
              rel="noopener"
              aria-label="Download on the App Store"
            >
              <img src="/marketing/landing/badge-app-store.svg" width="150" height="50" alt="Download on the App Store">
            </a>
            <a
              class="store-badge"
              :href="playUrl"
              target="_blank"
              rel="noopener"
              aria-label="Get it on Google Play"
            >
              <img src="/marketing/landing/badge-google-play.svg" width="169" height="50" alt="Get it on Google Play">
            </a>
            <button type="button" class="store ghost" @click="openLogin">
              <i class="ic" v-html="iconSvg('web')"></i>
              <span><small>Or study on the</small><b>Web</b></span>
            </button>
          </div>
          <div class="score">
            <span class="num">4.7</span>
            <span>
              <span class="stars" :aria-label="$t('home.reviewStars')">
                <i v-for="n in 5" :key="n" class="ic" v-html="iconSvg('star')"></i>
              </span>
              <small>Average rating on the App Store</small>
            </span>
          </div>
        </div>

        <div class="scene">
          <div class="blob" aria-hidden="true"></div>
          <div class="phone">
            <div class="screen">
              <video
                ref="heroVideoLight"
                class="hero-video shot-light"
                autoplay
                loop
                muted
                playsinline
                preload="auto"
                poster="/marketing/landing/hero-study-light-poster.png"
                aria-label="Looping iOS app recording of flashcards studied in Mopiq"
              >
                <source src="/marketing/landing/hero-study-light.mp4" type="video/mp4">
              </video>
              <video
                ref="heroVideoDark"
                class="hero-video shot-dark"
                autoplay
                loop
                muted
                playsinline
                preload="auto"
                poster="/marketing/landing/hero-study-dark-poster.png"
                aria-label="Looping dark mode iOS app recording of flashcards studied in Mopiq"
              >
                <source src="/marketing/landing/hero-study-dark.mp4" type="video/mp4">
              </video>
            </div>
          </div>
          <div class="sticker s1">
            <span class="t">Neuroanatomy</span>
            <p class="q">Which nerve is damaged in wrist drop?</p>
            <p class="a">The radial nerve.</p>
          </div>
          <div class="sticker s2">
            <span class="t">Japanese</span>
            <p class="q">凄い</p>
            <p class="a">sugoi · great, incredible</p>
          </div>
          <div class="sticker s3">
            <span class="t">Calculus</span>
            <p class="q">d/dx sin x = ?</p>
            <p class="a">cos x</p>
          </div>
          <div class="sticker s4">
            <i class="ic" v-html="iconSvg('sparkle')"></i>
            36 cards from Lecture 4.pdf
          </div>
        </div>
      </section>

      <section id="features" class="block wrap">
        <div class="head">
          <span class="eyebrow">Study smart with Mopiq</span>
          <h2>Everything you need to turn notes into memory</h2>
          <p>Flashcards, quizzes, diagrams and a timer, all built from your own material.</p>
        </div>
        <div class="grid">
          <article class="bento-card span6 wide src-card bg-lilac">
            <div>
              <span class="pill"><i class="ic" v-html="iconSvg('sparkle')"></i>AI flashcards</span>
              <h3>100% generated from your sources</h3>
              <p class="d">Upload a chapter and get cards built from exactly what you’ll be tested on.</p>
              <div class="srcs">
                <span class="src"><i class="ic" v-html="iconSvg('doc')"></i>PDF</span>
                <span class="src"><i class="ic" v-html="iconSvg('slides')"></i>Slides</span>
                <span class="src"><i class="ic" v-html="iconSvg('doc')"></i>Word</span>
                <span class="src"><i class="ic" v-html="iconSvg('audio')"></i>Lecture audio</span>
                <span class="src"><i class="ic" v-html="iconSvg('camera')"></i>Photos</span>
                <span class="src"><i class="ic" v-html="iconSvg('youtube')"></i>YouTube</span>
                <span class="src"><i class="ic" v-html="iconSvg('pen')"></i>Notes</span>
                <span class="src"><i class="ic" v-html="iconSvg('table')"></i>Spreadsheet</span>
                <span class="src"><i class="ic" v-html="iconSvg('cards')"></i>Anki</span>
              </div>
              <button type="button" class="lbtn" @click="openLogin">Try it now</button>
            </div>
            <div class="gen-stage">
              <div>
                <div class="paper">
                  <div class="paper-meta"><i class="ic" v-html="iconSvg('doc')"></i>Endocrinology · Lecture 4</div>
                  <h4>The pancreas and blood glucose</h4>
                  <p><mark>Insulin is secreted by the β-cells of the pancreatic islets</mark> after a meal and lowers blood glucose.</p>
                  <p>During fasting, <mark>α-cells release glucagon</mark>, which raises glucose by stimulating glycogen breakdown.</p>
                  <p><mark>ADH is made in the hypothalamus</mark> and stored in the posterior pituitary.</p>
                </div>
                <span class="paper-name">Endocrinology.pdf</span>
              </div>
              <svg class="wires" viewBox="0 0 64 250" aria-hidden="true">
                <path d="M4 125C34 125 30 40 60 40" />
                <path d="M4 125H60" />
                <path d="M4 125C34 125 30 210 60 210" />
                <circle cx="4" cy="125" r="5" />
              </svg>
              <div class="gen">
                <div class="gcard">
                  <span class="t">Cloze</span>
                  <p class="q"><span class="clz">Insulin</span> is secreted by the β-cells of the pancreas.</p>
                </div>
                <div class="gcard">
                  <span class="t">Basic</span>
                  <p class="q">Which hormone raises blood glucose during fasting?</p>
                  <p class="a">Glucagon, from the α-cells.</p>
                </div>
                <div class="gcard">
                  <span class="t">Basic</span>
                  <p class="q">Where is ADH produced?</p>
                  <p class="a">In the hypothalamus. It’s released by the posterior pituitary.</p>
                </div>
              </div>
            </div>
          </article>

          <article class="bento-card span6 wide srs-card bg-sky">
            <div>
              <span class="pill"><i class="ic" v-html="iconSvg('repeat')"></i>Spaced repetition</span>
              <h3>Never forget with spaced repetition</h3>
              <p class="d">Rate each card Again, Hard, Good or Easy. Mopiq schedules the next review at the right time, so you spend your time on what still needs work. Try it here.</p>
            </div>
            <div class="inner">
              <div
                class="study"
                :class="{
                  'is-revealed': studyRevealed,
                  'is-switching': studySwitching,
                  'is-instant': studyInstant,
                }"
              >
                <div class="study-top">
                  <span class="study-tag">{{ currentStudyCard.tag }}</span>
                  <span class="study-count">{{ studyIndex + 1 }} / {{ studyCards.length }}</span>
                </div>
                <div class="study-card" aria-live="polite">
                  <p class="study-q">{{ currentStudyCard.q }}</p>
                  <div class="study-a-wrap" :aria-hidden="!studyRevealed">
                    <div class="study-a">
                      <div class="study-a-inner">
                        <hr>
                        <p>{{ currentStudyCard.a }}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="study-actions">
                  <button
                    type="button"
                    class="study-show"
                    :aria-hidden="studyRevealed"
                    :tabindex="studyRevealed ? -1 : 0"
                    @click="revealStudy"
                  >
                    <svg class="study-eye" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
                      <circle cx="12" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="1.8" />
                    </svg>
                    Show Answer
                  </button>
                  <div class="study-grades" :aria-hidden="!studyRevealed">
                    <div v-for="rate in studyRates" :key="rate.id" class="grade-col">
                      <div class="grade-interval">{{ rate.interval }}</div>
                      <button
                        type="button"
                        class="grade"
                        :class="rate.id"
                        :tabindex="studyRevealed ? 0 : -1"
                        @click="rateStudy"
                      >
                        <svg class="grade-face" viewBox="0 0 20 20" aria-hidden="true">
                          <path fill-rule="evenodd" :d="rate.icon" />
                        </svg>
                        {{ rate.label }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <article class="bento-card span3 bg-mint">
            <span class="pill"><i class="ic" v-html="iconSvg('quiz')"></i>Quizzes &amp; mock exams</span>
            <h3>Get confident with mock exams</h3>
            <p class="d">Quick quizzes and timed mock exams built from your cards.</p>
            <div class="inner">
              <div class="quiz">
                <div class="quiz-progress">
                  <span v-for="(_, i) in quizItems" :key="i" :class="{ on: i <= quizIndex }"><i></i></span>
                </div>
                <div
                  class="quiz-stage"
                  :class="{ 'is-leaving': quizLeaving, 'is-entering': quizEntering }"
                  aria-live="polite"
                >
                  <p class="quiz-q">{{ currentQuiz.q }}</p>
                  <div class="quiz-options" :class="{ 'is-answered': quizChosen !== null }">
                    <button
                      v-for="(option, i) in currentQuiz.options"
                      :key="i"
                      type="button"
                      :disabled="quizChosen !== null"
                      :class="{
                        'is-correct': quizChosen !== null && i === currentQuiz.answer,
                        'is-wrong': quizChosen !== null && i === quizChosen && i !== currentQuiz.answer,
                      }"
                      @click="chooseQuiz(i)"
                    >
                      <span class="quiz-letter">
                        {{
                          quizChosen !== null && i === currentQuiz.answer
                            ? '✓'
                            : quizChosen !== null && i === quizChosen
                              ? '✕'
                              : 'ABCD'[i]
                        }}
                      </span>
                      <span>{{ option }}</span>
                    </button>
                  </div>
                  <div class="quiz-foot-wrap" :class="{ 'is-open': quizChosen !== null }" :aria-hidden="quizChosen === null">
                    <div class="quiz-foot-clip">
                      <div class="quiz-foot">
                        <p class="quiz-why">
                          {{ quizChosen === currentQuiz.answer ? 'Correct.' : 'Not quite.' }} {{ currentQuiz.why }}
                        </p>
                        <button
                          type="button"
                          class="quiz-next"
                          :tabindex="quizChosen === null ? -1 : 0"
                          @click="nextQuiz"
                        >
                          {{ quizIndex === quizItems.length - 1 ? 'Start again' : 'Next question' }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <article class="bento-card span3 bg-lime">
            <span class="pill"><i class="ic" v-html="iconSvg('occlusion')"></i>Image occlusion</span>
            <h3>Master diagrams</h3>
            <p class="d">Hide labels on any diagram. Tap any mask to reveal the structure underneath.</p>
            <div class="inner">
              <div class="io-card">
                <div class="io-shell">
                  <div class="io-frame">
                    <img src="/marketing/landing/heart-anatomy.png" alt="Labeled human heart conduction and valve anatomy diagram">
                    <div class="io-masks">
                      <button
                        v-for="m in heartMasks"
                        :key="m.n"
                        type="button"
                        class="io-mask"
                        :class="[m.target ? 'target' : 'other', { 'is-open': openMasks.has(m.n) }]"
                        :style="{ left: `${m.left}%`, top: `${m.top}%`, width: `${m.width}%`, height: `${m.height}%` }"
                        :aria-pressed="openMasks.has(m.n)"
                        :aria-label="`Reveal ${m.label}`"
                        title="Tap to reveal"
                        @click="toggleMask(m.n)"
                      ></button>
                    </div>
                  </div>
                </div>
                <button type="button" class="io-toggle" @click="toggleAllMasks">
                  {{ allMasksOpen ? 'Hide Answers' : 'Show Answers' }}
                </button>
              </div>
            </div>
          </article>

          <article class="bento-card span3 bg-peach">
            <span class="pill"><i class="ic" v-html="iconSvg('sparkle')"></i>Ask AI</span>
            <h3>Stuck? Just ask</h3>
            <p class="d">Get any card explained in plain words.</p>
            <div class="bubbles ai-live" :class="{ 'is-fading': aiFading }" aria-live="polite">
              <div
                v-for="msg in aiMessages"
                :key="msg.id"
                class="bubble"
                :class="[msg.role, { 'ai-thinking': msg.thinking, 'is-streaming': msg.streaming }]"
              >
                <template v-if="msg.thinking">
                  <span class="ai-think-ic">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 3 13.9 8.1 19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" fill="currentColor" />
                    </svg>
                  </span>
                  <span class="ai-think-label">Thinking</span>
                  <span class="ai-think-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                </template>
                <template v-else>
                  <span>{{ msg.text }}</span>
                  <span v-if="msg.streaming" class="ai-cursor" aria-hidden="true"></span>
                </template>
              </div>
            </div>
          </article>

          <article class="bento-card span3 bg-rose">
            <span class="pill"><i class="ic" v-html="iconSvg('timer')"></i>Study time</span>
            <h3>Keep track of study time</h3>
            <p class="d">Every session logged automatically — today’s minutes, total time and active days.</p>
            <div class="study-time">
              <p class="st-label">TIME STUDIED TODAY</p>
              <div class="st-value" role="timer" aria-live="off">
                <span v-if="timerHours > 0" class="st-part st-hours">
                  <span class="st-digits">
                    <span v-for="(d, i) in timerSlots.hours" :key="`h-${i}-${d.tick}`" class="st-slot">
                      <span class="st-reel" :class="{ 'is-rolling': d.rolling }" :style="{ transitionDelay: `${d.delay}ms` }">
                        <span class="st-cell">{{ d.prev }}</span>
                        <span class="st-cell">{{ d.curr }}</span>
                      </span>
                    </span>
                  </span>
                  <span class="st-unit">h</span>
                </span>
                <span class="st-part st-mins">
                  <span class="st-digits">
                    <span v-for="(d, i) in timerSlots.mins" :key="`m-${i}-${d.tick}`" class="st-slot">
                      <span class="st-reel" :class="{ 'is-rolling': d.rolling }" :style="{ transitionDelay: `${d.delay}ms` }">
                        <span class="st-cell">{{ d.prev }}</span>
                        <span class="st-cell">{{ d.curr }}</span>
                      </span>
                    </span>
                  </span>
                  <span class="st-unit">m</span>
                </span>
                <span class="st-part st-secs">
                  <span class="st-digits">
                    <span v-for="(d, i) in timerSlots.secs" :key="`s-${i}-${d.tick}`" class="st-slot">
                      <span class="st-reel" :class="{ 'is-rolling': d.rolling }" :style="{ transitionDelay: `${d.delay}ms` }">
                        <span class="st-cell">{{ d.prev }}</span>
                        <span class="st-cell">{{ d.curr }}</span>
                      </span>
                    </span>
                  </span>
                  <span class="st-unit">s</span>
                </span>
              </div>
              <div class="st-divider" aria-hidden="true"></div>
              <div class="st-meta">
                <span class="st-total">{{ formattedTotalTime }}</span>
                <span class="st-dot st-dot-mid" aria-hidden="true">•</span>
                <span class="st-since">since Oct 4</span>
                <span class="st-dot" aria-hidden="true">•</span>
                <span class="st-days">7 active days</span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section id="devices" class="block">
        <div class="head wrap">
          <span class="eyebrow">Study anywhere</span>
          <h2>Your decks on every screen</h2>
          <p>Start on your iPhone, review on your Android phone and finish on your Mac or in the browser. One account keeps everything in sync.</p>
        </div>
        <div class="stage-wrap">
          <div class="stage">
            <div class="lineup">
              <a class="dev dev-phone" :href="storeUrl" target="_blank" rel="noopener">
                <div class="bezel">
                  <div class="dev-scr">
                    <img class="shot-light" src="/marketing/landing/iphone-light.webp" alt="Heart Anatomy flashcard on Mopiq for iPhone">
                    <img class="shot-dark" src="/marketing/landing/iphone-dark.webp" alt="Heart Anatomy flashcard on Mopiq for iPhone in dark mode">
                  </div>
                </div>
                <span class="dev-cap"><i class="ic" v-html="iconSvg('iphone')"></i>iPhone</span>
                <span class="dev-store">App Store</span>
              </a>
              <a class="dev dev-tablet" :href="storeUrl" target="_blank" rel="noopener">
                <div class="bezel">
                  <div class="dev-scr">
                    <img class="shot-light" src="/marketing/landing/ipad-light.webp" alt="Heart Anatomy flashcard on Mopiq for iPad">
                    <img class="shot-dark" src="/marketing/landing/ipad-dark.webp" alt="Heart Anatomy flashcard on Mopiq for iPad in dark mode">
                  </div>
                </div>
                <span class="dev-cap"><i class="ic" v-html="iconSvg('ipad')"></i>iPad</span>
                <span class="dev-store">App Store</span>
              </a>
              <a class="dev dev-mac" :href="storeUrl" target="_blank" rel="noopener">
                <div class="bezel">
                  <div class="dev-scr">
                    <img class="shot-light" src="/marketing/landing/mac-light.webp" alt="Heart Anatomy flashcard on Mopiq for Mac">
                    <img class="shot-dark" src="/marketing/landing/mac-dark.webp" alt="Heart Anatomy flashcard on Mopiq for Mac in dark mode">
                  </div>
                </div>
                <div class="mac-base"></div>
                <span class="dev-cap"><i class="ic" v-html="iconSvg('mac')"></i>Mac</span>
                <span class="dev-store">App Store</span>
              </a>
              <a class="dev dev-android" :href="playUrl" target="_blank" rel="noopener">
                <div class="bezel">
                  <div class="dev-scr">
                    <img class="shot-light" src="/marketing/landing/android-light.webp" alt="Heart Anatomy flashcard on Mopiq for Android">
                    <img class="shot-dark" src="/marketing/landing/android-dark.webp" alt="Heart Anatomy flashcard on Mopiq for Android in dark mode">
                  </div>
                </div>
                <span class="dev-cap"><i class="ic" v-html="iconSvg('android')"></i>Android</span>
                <span class="dev-store">Google Play</span>
              </a>
              <button type="button" class="dev dev-web" @click="openLogin">
                <div class="bezel">
                  <div class="bar"><i></i><i></i><i></i><span>mopiq.app/study</span></div>
                  <div class="dev-scr">
                    <img class="shot-light" src="/marketing/landing/web-light.webp" alt="Heart Anatomy flashcard on Mopiq Web">
                    <img class="shot-dark" src="/marketing/landing/web-dark.webp" alt="Heart Anatomy flashcard on Mopiq Web in dark mode">
                  </div>
                </div>
                <span class="dev-cap"><i class="ic" v-html="iconSvg('web')"></i>Web</span>
                <span class="dev-store">mopiq.app</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="goals" class="block wrap">
        <div class="head">
          <span class="eyebrow">Achieve your goals</span>
          <h2>Made for whatever you’re working towards</h2>
        </div>
        <div>
          <div class="tabs" role="tablist">
            <button type="button" role="tab" :aria-selected="activeGoal === 'med'" @click="activeGoal = 'med'">Medicine &amp; nursing</button>
            <button type="button" role="tab" :aria-selected="activeGoal === 'exam'" @click="activeGoal = 'exam'">Exam prep</button>
            <button type="button" role="tab" :aria-selected="activeGoal === 'lang'" @click="activeGoal = 'lang'">Languages</button>
            <button type="button" role="tab" :aria-selected="activeGoal === 'life'" @click="activeGoal = 'life'">Everyday learning</button>
          </div>
          <div v-show="activeGoal === 'med'" class="goal" role="tabpanel">
            <div class="fcard">
              <span class="t">Cardiology</span>
              <p class="q">Which structure is the natural pacemaker of the heart?</p>
              <p class="a">The sinoatrial (SA) node in the upper wall of the right atrium.</p>
            </div>
            <div>
              <h3>Walk into the exam ready</h3>
              <p>Turn lecture slides into cards, label anatomy diagrams with image occlusion, and keep a daily queue so exam week is recall, not cramming.</p>
              <blockquote>
                “I use it regularly for medical school. Much nicer than classic Anki — and it actually makes studying fun.”
                <cite>Lucy · Medical student · App Store</cite>
              </blockquote>
              <button type="button" class="lbtn" @click="openLogin">Start studying</button>
            </div>
          </div>
          <div v-show="activeGoal === 'exam'" class="goal g-peach" role="tabpanel">
            <div class="fcard">
              <span class="t">Security exam</span>
              <p class="q">What does the A in the CIA triad stand for?</p>
              <p class="a">Availability — ensuring systems and data stay accessible when needed.</p>
            </div>
            <div>
              <h3>Pass your certification</h3>
              <p>Build a deck from the syllabus, practise with mock exams, and let spaced repetition handle what to review each day.</p>
              <blockquote>
                “I’ve been using this for a couple of weeks to prepare for my CSP exam. Of all the apps I tried, this is the only one that does exactly what I needed.”
                <cite>TootRey · CSP exam · App Store</cite>
              </blockquote>
              <button type="button" class="lbtn" @click="openLogin">Start studying</button>
            </div>
          </div>
          <div v-show="activeGoal === 'lang'" class="goal g-mint" role="tabpanel">
            <div class="fcard">
              <span class="t">Spanish · C1</span>
              <p class="q">What does “buscarle tres pies al gato” mean?</p>
              <p class="a">To overcomplicate things or look for problems that aren’t there.</p>
            </div>
            <div>
              <h3>Make vocabulary stick</h3>
              <p>Add words as you meet them or snap a photo of your textbook. Review at the right moment instead of rereading lists.</p>
              <blockquote>
                “I’ve used it to learn over 1,000 Spanish words in a few months. Really efficient.”
                <cite>Sam · Spanish vocabulary · App Store</cite>
              </blockquote>
              <button type="button" class="lbtn" @click="openLogin">Start studying</button>
            </div>
          </div>
          <div v-show="activeGoal === 'life'" class="goal g-sky" role="tabpanel">
            <div class="fcard">
              <span class="t">History</span>
              <p class="q">When did the Berlin Wall fall?</p>
              <p class="a">9 November 1989 — opening the border between East and West Berlin after 28 years.</p>
            </div>
            <div>
              <h3>Keep knowledge, not notes</h3>
              <p>History, music theory, geography or anything you’re curious about. Cards come back right before you’d forget them.</p>
              <blockquote>
                “You learn extremely effectively with these flashcards — I barely forget what I’ve studied.”
                <cite>Marcus · Languages · App Store</cite>
              </blockquote>
              <button type="button" class="lbtn" @click="openLogin">Start studying</button>
            </div>
          </div>
        </div>
      </section>

      <section class="block wrap">
        <div class="head">
          <span class="eyebrow">Every kind of card</span>
          <h2>Basic, cloze, images and more</h2>
          <p>Write cards yourself, generate them with AI, or import your Anki decks.</p>
        </div>
        <div class="types">
          <div class="type">
            <div class="fcard">
              <span class="t">Chemistry</span>
              <p class="q">What is Avogadro’s number?</p>
              <p class="a">6.022 × 10²³ particles per mole.</p>
            </div>
            <h3>Basic</h3>
            <p>A question on the front, the answer on the back.</p>
          </div>
          <div class="type">
            <div class="fcard">
              <span class="t">Endocrinology</span>
              <p class="q"><span class="clz">[ … ]</span> is secreted by the β-cells of the pancreas.</p>
              <p class="a">Insulin.</p>
            </div>
            <h3>Cloze</h3>
            <p>Hide a word inside a sentence and fill it in.</p>
          </div>
          <div class="type">
            <div class="fcard">
              <span class="t">Japanese</span>
              <p class="q">great, incredible</p>
              <p class="a">凄い (すごい) — reviewed in both directions.</p>
            </div>
            <h3>Reversed</h3>
            <p>Study a word from both sides.</p>
          </div>
          <div class="type">
            <div class="fcard">
              <span class="t">Heart anatomy</span>
              <div class="mini-occ-shell" aria-hidden="true">
                <div class="mini-occ-photo">
                  <img src="/marketing/landing/heart-anatomy.png" alt="">
                  <i
                    v-for="m in heartMasks"
                    :key="m.n"
                    :class="{ tg: m.target }"
                    :style="{ left: `${m.left}%`, top: `${m.top}%`, width: `${m.width}%`, height: `${m.height}%` }"
                  ></i>
                </div>
              </div>
            </div>
            <h3>Image occlusion</h3>
            <p>Hide labels on a diagram and recall them.</p>
          </div>
        </div>
      </section>

      <section id="reviews" class="block" :aria-label="$t('home.proofTitle')">
        <div class="wrap">
          <div class="reviews-head">
            <div class="reviews-head-copy">
              <span class="eyebrow">App Store reviews</span>
              <h2>{{ $t('home.proofTitle') }}</h2>
              <p>From med school exams to daily language practice — real 5-star reviews from learners using Mopiq every day.</p>
            </div>
            <div class="score-sticker">
              <span class="n">4.7</span>
              <div>
                <span class="stars" :aria-label="$t('home.reviewStars')">
                  <i v-for="n in 5" :key="n" class="ic" v-html="iconSvg('star')"></i>
                </span>
                <strong>App Store rating</strong>
                <small>5-star student favorite</small>
              </div>
            </div>
          </div>
        </div>
        <div class="reviews-wall">
          <div class="reviews">
            <div class="reviews-track">
              <div
                v-for="copy in 2"
                :key="`top-${copy}`"
                class="review-group"
                :aria-hidden="copy === 2 ? 'true' : undefined"
              >
                <article v-for="review in reviewRowTop" :key="`top-${copy}-${review.id}`" class="review">
                  <div class="review-stars" :aria-label="$t('home.reviewStars')">
                    <i v-for="n in 5" :key="n" class="ic" v-html="iconSvg('star')"></i>
                  </div>
                  <p>“{{ $t('home.reviews.' + review.id + '.quote') }}”</p>
                  <footer>
                    <span class="review-avatar">{{ review.initials }}</span>
                    <span>
                      <strong>{{ review.name }}</strong>
                      <small>{{ $t('home.reviews.' + review.id + '.role') }} · {{ $t('home.reviewSource') }}</small>
                    </span>
                  </footer>
                </article>
              </div>
            </div>
          </div>

          <div class="reviews reviews-rev">
            <div class="reviews-track">
              <div
                v-for="copy in 2"
                :key="`bot-${copy}`"
                class="review-group"
                :aria-hidden="copy === 2 ? 'true' : undefined"
              >
                <article v-for="review in reviewRowBottom" :key="`bot-${copy}-${review.id}`" class="review">
                  <div class="review-stars" :aria-label="$t('home.reviewStars')">
                    <i v-for="n in 5" :key="n" class="ic" v-html="iconSvg('star')"></i>
                  </div>
                  <p>“{{ $t('home.reviews.' + review.id + '.quote') }}”</p>
                  <footer>
                    <span class="review-avatar">{{ review.initials }}</span>
                    <span>
                      <strong>{{ review.name }}</strong>
                      <small>{{ $t('home.reviews.' + review.id + '.role') }} · {{ $t('home.reviewSource') }}</small>
                    </span>
                  </footer>
                </article>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" class="block wrap">
        <div class="head">
          <span class="eyebrow">FAQ</span>
          <h2>{{ $t('home.faqTitle') }}</h2>
        </div>
        <div class="faq">
          <details v-for="(item, idx) in faqItems" :key="item.q" class="faq-item" :open="idx === 0">
            <summary>
              <span>{{ item.q }}</span>
              <i class="faq-plus" aria-hidden="true" v-html="iconSvg('plus')"></i>
            </summary>
            <div class="faq-a">
              <p v-for="(para, pIdx) in item.parts" :key="pIdx">
                <template v-for="(seg, sIdx) in para" :key="sIdx">
                  <router-link v-if="seg.type === 'route'" :to="seg.to">{{ seg.label }}</router-link>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </p>
            </div>
          </details>
        </div>
      </section>

      <div class="wrap">
        <section id="download" class="download">
          <div>
            <h2>Download Mopiq</h2>
            <p>Free to start. 4.7 stars on the App Store.</p>
            <div class="stores">
              <a
                class="store-badge"
                :href="storeUrl"
                target="_blank"
                rel="noopener"
                aria-label="Download on the App Store"
              >
                <img src="/marketing/landing/badge-app-store.svg" width="150" height="50" alt="Download on the App Store">
              </a>
              <a
                class="store-badge"
                :href="playUrl"
                target="_blank"
                rel="noopener"
                aria-label="Get it on Google Play"
              >
                <img src="/marketing/landing/badge-google-play.svg" width="169" height="50" alt="Get it on Google Play">
              </a>
              <button type="button" class="store ghost" @click="openLogin">
                <i class="ic" v-html="iconSvg('web')"></i>
                <span><small>Or study on the</small><b>Web</b></span>
              </button>
            </div>
          </div>
          <div class="dl-list">
            <span><i class="ic" v-html="iconSvg('iphone')"></i>iPhone</span>
            <span><i class="ic" v-html="iconSvg('ipad')"></i>iPad</span>
            <span><i class="ic" v-html="iconSvg('mac')"></i>Mac</span>
            <span><i class="ic" v-html="iconSvg('android')"></i>Android</span>
            <span><i class="ic" v-html="iconSvg('web')"></i>Web browser</span>
          </div>
        </section>
      </div>
    </main>

    <footer class="site">
      <div class="wrap">
        <a class="brand" href="#top">
          <img src="/logo-small.svg" alt="Mopiq">
          <span>Mopiq</span>
        </a>
        <span>© {{ year }} Mopiq</span>
        <nav :aria-label="$t('common.legal')">
          <router-link to="/pricing">Pricing</router-link>
          <router-link to="/privacy">{{ $t('common.privacy') }}</router-link>
          <router-link to="/terms">{{ $t('common.terms') }}</router-link>
          <router-link to="/refund">{{ $t('common.refund') }}</router-link>
          <a :href="helpUrl" target="_blank" rel="noopener">{{ $t('common.support') }}</a>
        </nav>
      </div>
    </footer>

    <Login :open="loginOpen" :next="loginNext" @dismiss="closeLogin" />
  </div>
</template>

<script>
import { APP_STORE_URL, GOOGLE_PLAY_URL, HELP_CENTER_URL } from '../constants';
import { trackAnonymousLandingVisit } from '../analytics';
import { authReady, isLoggedIn } from '../auth/session';
import { getTheme, setTheme, subscribeTheme } from '../theme/theme';
import LanguagePicker from './LanguagePicker.vue';
import Login from './Login.vue';
import {
  AI_SCRIPT,
  FAQ_ITEMS,
  HEART_MASKS,
  LANDING_ICONS,
  QUIZ_DEMO_ITEMS,
  REVIEW_ROW_BOTTOM,
  REVIEW_ROW_TOP,
  STUDY_DEMO_CARDS,
  STUDY_RATES,
} from './homeLandingData';

export default {
  name: 'HomePage',
  components: { LanguagePicker, Login },
  data() {
    return {
      storeUrl: APP_STORE_URL,
      playUrl: GOOGLE_PLAY_URL,
      helpUrl: HELP_CENTER_URL,
      loginOpen: false,
      currentTheme: getTheme(),
      unsubscribeTheme: null,
      onAnalyticsConsent: null,

      // Interactive study demo
      studyCards: STUDY_DEMO_CARDS,
      studyRates: STUDY_RATES,
      studyIndex: 0,
      studyRevealed: false,
      studySwitching: false,
      studyInstant: false,

      // Interactive quiz demo
      quizItems: QUIZ_DEMO_ITEMS,
      quizIndex: 0,
      quizChosen: null,
      quizLeaving: false,
      quizEntering: false,

      // Interactive image occlusion
      heartMasks: HEART_MASKS,
      openMasks: new Set(),

      // Live Ask AI demo
      aiMessages: [],
      aiFading: false,
      aiRunToken: 0,
      aiMsgSeq: 0,

      // Live iOS study timer odometer
      todaySec: 12 * 60 + 47,
      totalSec: 47 * 60 + 23,
      timerTick: 0,
      timerSlots: {
        hours: [],
        mins: [],
        secs: [],
      },
      prevTimerStr: { hours: '', mins: '', secs: '' },
      timerInterval: null,
      pendingTimeouts: [],

      // Goals tabs
      activeGoal: 'med',

      // Reviews & FAQ
      reviewRowTop: REVIEW_ROW_TOP,
      reviewRowBottom: REVIEW_ROW_BOTTOM,
      faqItems: FAQ_ITEMS,
    };
  },
  computed: {
    year() {
      return new Date().getFullYear();
    },
    loginNext() {
      const next = this.$route.query.next;
      return typeof next === 'string' ? next : '';
    },
    currentStudyCard() {
      return this.studyCards[this.studyIndex];
    },
    currentQuiz() {
      return this.quizItems[this.quizIndex];
    },
    allMasksOpen() {
      return this.heartMasks.every((m) => this.openMasks.has(m.n));
    },
    timerHours() {
      return Math.floor(this.todaySec / 3600);
    },
    formattedTotalTime() {
      const sec = this.totalSec;
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      if (h > 0) return m > 0 ? `${h}h ${m}m total` : `${h}h total`;
      if (m > 0) return s > 0 ? `${m}m ${s}s total` : `${m}m total`;
      return `${s}s total`;
    },
  },
  watch: {
    '$route.query.login': {
      immediate: true,
      handler(value) {
        this.loginOpen = value === '1' || value === 'true';
      },
    },
  },
  async created() {
    this.updateTimerSlots(false);
    this.onAnalyticsConsent = () => {
      void trackAnonymousLandingVisit({
        loggedIn: false,
        path: this.$route.path,
        nextQuery: this.loginNext,
      });
    };
    window.addEventListener('mopiq-analytics-consent', this.onAnalyticsConsent);
    await authReady;
    if (isLoggedIn()) {
      this.$router.replace('/decks');
      return;
    }
    void trackAnonymousLandingVisit({
      loggedIn: false,
      path: this.$route.path,
      nextQuery: this.loginNext,
    });
  },
  mounted() {
    this.unsubscribeTheme = subscribeTheme((theme) => {
      this.currentTheme = theme;
      this.syncHeroVideos();
    });
    this.syncHeroVideos();
    this.startAiLoop();
    this.timerInterval = setInterval(() => {
      this.todaySec += 1;
      this.totalSec += 1;
      this.updateTimerSlots(true);
    }, 1000);
  },
  beforeUnmount() {
    if (this.onAnalyticsConsent) {
      window.removeEventListener('mopiq-analytics-consent', this.onAnalyticsConsent);
    }
    if (this.unsubscribeTheme) this.unsubscribeTheme();
    this.aiRunToken += 1;
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.pendingTimeouts.forEach((t) => clearTimeout(t));
    this.pendingTimeouts = [];
  },
  methods: {
    iconSvg(name) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LANDING_ICONS[name] || ''}</svg>`;
    },
    prefersReducedMotion() {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    },
    scheduleTimeout(fn, ms) {
      const id = setTimeout(() => {
        this.pendingTimeouts = this.pendingTimeouts.filter((t) => t !== id);
        fn();
      }, ms);
      this.pendingTimeouts.push(id);
    },
    wait(ms) {
      return new Promise((resolve) => this.scheduleTimeout(resolve, ms));
    },
    toggleTheme() {
      const next = this.currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(next);
    },
    syncHeroVideos() {
      const reduce = this.prefersReducedMotion();
      const light = this.$refs.heroVideoLight;
      const dark = this.$refs.heroVideoDark;
      const isDark = this.currentTheme === 'dark';
      if (light) {
        if (!isDark && !reduce) light.play().catch(() => {});
        else light.pause();
      }
      if (dark) {
        if (isDark && !reduce) dark.play().catch(() => {});
        else dark.pause();
      }
    },
    openLogin() {
      this.loginOpen = true;
      if (this.$route.query.login === '1') return;
      this.$router.replace({ path: '/', query: { ...this.$route.query, login: '1' } });
    },
    closeLogin() {
      this.loginOpen = false;
      if (!this.$route.query.login) return;
      const query = { ...this.$route.query };
      delete query.login;
      this.$router.replace({ path: '/', query });
    },
    revealStudy() {
      if (this.studySwitching) return;
      this.studyRevealed = true;
    },
    rateStudy() {
      if (this.studySwitching) return;
      const nextIdx = (this.studyIndex + 1) % this.studyCards.length;
      if (this.prefersReducedMotion()) {
        this.studyIndex = nextIdx;
        this.studyRevealed = false;
        return;
      }
      this.studySwitching = true;
      this.scheduleTimeout(() => {
        this.studyInstant = true;
        this.studyIndex = nextIdx;
        this.studyRevealed = false;
        this.$nextTick(() => {
          requestAnimationFrame(() => {
            this.studyInstant = false;
            this.studySwitching = false;
          });
        });
      }, 170);
    },
    chooseQuiz(optionIdx) {
      if (this.quizChosen !== null || this.quizLeaving) return;
      this.quizChosen = optionIdx;
    },
    nextQuiz() {
      if (this.quizLeaving) return;
      const nextIdx = (this.quizIndex + 1) % this.quizItems.length;
      if (this.prefersReducedMotion()) {
        this.quizIndex = nextIdx;
        this.quizChosen = null;
        return;
      }
      this.quizLeaving = true;
      this.scheduleTimeout(() => {
        this.quizLeaving = false;
        this.quizEntering = true;
        this.quizIndex = nextIdx;
        this.quizChosen = null;
        this.$nextTick(() => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              this.quizEntering = false;
            });
          });
        });
      }, 200);
    },
    toggleMask(maskNum) {
      const next = new Set(this.openMasks);
      if (next.has(maskNum)) next.delete(maskNum);
      else next.add(maskNum);
      this.openMasks = next;
    },
    toggleAllMasks() {
      if (this.allMasksOpen) {
        this.openMasks = new Set();
      } else {
        this.openMasks = new Set(this.heartMasks.map((m) => m.n));
      }
    },
    async startAiLoop() {
      const token = ++this.aiRunToken;
      if (this.prefersReducedMotion()) {
        this.aiMessages = AI_SCRIPT.map((item) => ({
          id: ++this.aiMsgSeq,
          role: item.role,
          text: item.text,
        }));
        return;
      }
      while (token === this.aiRunToken) {
        this.aiFading = false;
        this.aiMessages = [];
        await this.wait(450);
        if (token !== this.aiRunToken) return;

        for (let i = 0; i < AI_SCRIPT.length; i += 1) {
          const item = AI_SCRIPT[i];
          if (!item) continue;
          if (item.role === 'me') {
            this.aiMessages.push({
              id: ++this.aiMsgSeq,
              role: 'me',
              text: item.text,
            });
            await this.wait(650);
            if (token !== this.aiRunToken) return;
          } else {
            const thinkId = ++this.aiMsgSeq;
            this.aiMessages.push({
              id: thinkId,
              role: 'ai',
              text: '',
              thinking: true,
            });
            await this.wait(1350);
            if (token !== this.aiRunToken) return;

            const streamMsg = {
              id: ++this.aiMsgSeq,
              role: 'ai',
              text: '',
              streaming: true,
            };
            const thinkIdx = this.aiMessages.findIndex((m) => m.id === thinkId);
            if (thinkIdx !== -1) this.aiMessages.splice(thinkIdx, 1, streamMsg);

            const words = item.text.split(' ');
            for (let w = 0; w < words.length; w += 1) {
              const word = words[w] || '';
              streamMsg.text += (w === 0 ? '' : ' ') + word;
              await this.wait(58 + (word.endsWith('.') || word.endsWith('—') ? 95 : 0));
              if (token !== this.aiRunToken) return;
            }
            streamMsg.streaming = false;
            await this.wait(i === AI_SCRIPT.length - 1 ? 3400 : 900);
            if (token !== this.aiRunToken) return;
          }
        }

        this.aiFading = true;
        await this.wait(480);
      }
    },
    updateTimerSlots(animate) {
      const reduce = typeof window !== 'undefined' && this.prefersReducedMotion();
      const shouldAnimate = animate && !reduce;
      const h = Math.floor(this.todaySec / 3600);
      const m = Math.floor((this.todaySec % 3600) / 60);
      const s = this.todaySec % 60;
      const next = {
        hours: h > 0 ? String(h) : '',
        mins: String(m),
        secs: String(s).padStart(2, '0'),
      };

      const changedRefs = [];
      ['hours', 'mins', 'secs'].forEach((key) => {
        const str = next[key];
        const oldStr = this.prevTimerStr[key];
        const currentSlots = this.timerSlots[key];
        if (str.length !== currentSlots.length) {
          this.timerSlots[key] = [...str].map((ch) => ({
            prev: ch,
            curr: ch,
            rolling: false,
            delay: 0,
            tick: ++this.timerTick,
          }));
        } else {
          [...str].forEach((ch, idx) => {
            const prevCh = oldStr[idx] ?? ch;
            if (prevCh !== ch) {
              const slot = {
                prev: shouldAnimate ? prevCh : ch,
                curr: ch,
                rolling: false,
                delay: 0,
                tick: ++this.timerTick,
              };
              this.timerSlots[key][idx] = slot;
              if (shouldAnimate) changedRefs.push(slot);
            }
          });
        }
        this.prevTimerStr[key] = str;
      });

      if (changedRefs.length > 0) {
        changedRefs.forEach((slot, idx) => {
          slot.delay = (changedRefs.length - 1 - idx) * 35;
        });
        this.$nextTick(() => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              changedRefs.forEach((slot) => {
                slot.rolling = true;
              });
            });
          });
        });
      }
    },
  },
};
</script>

<style scoped>
.landing {
  --bg: #fffdf7;
  --s1: #ffffff;
  --s2: #f6f2e8;
  --ink: #18213a;
  --muted: #58637d;
  --line: #e9e3d4;
  --blue: #007aff;
  --sun: #ffd23f;
  --sky: #d9ecff;
  --mint: #d8f5e7;
  --lilac: #e7e0ff;
  --peach: #ffe4d6;
  --rose: #ffdce9;
  --lime: #e6f6c4;
  --shadow: 0 22px 50px #18213a18;
  --hard: 0 4px 0 #18213a;
  --grade-again-bg: #fecaca;
  --grade-again-border: #f87171;
  --grade-again-text: #b91c1c;
  --grade-hard-bg: #fef08a;
  --grade-hard-border: #facc15;
  --grade-hard-text: #a16207;
  --grade-good-bg: #d9f99d;
  --grade-good-border: #a3e635;
  --grade-good-text: #4d7c0f;
  --grade-easy-bg: #a5f3fc;
  --grade-easy-border: #22d3ee;
  --grade-easy-text: #0e7490;
  --grade-interval: #64748b;
  --io-pill-border: #cbd5e1;

  min-height: 100vh;
  background: var(--bg);
  color: var(--ink);
  font: 17px/1.55 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.landing.is-dark {
  --bg: #0f1422;
  --s1: #171e31;
  --s2: #1f2840;
  --ink: #f4f6fc;
  --muted: #a2aec8;
  --line: #2a3552;
  --sun: #f2be22;
  --sky: #1c3152;
  --mint: #193933;
  --lilac: #2d264d;
  --peach: #442b23;
  --rose: #4a2236;
  --lime: #2f3a17;
  --shadow: 0 24px 60px #0008;
  --hard: 0 4px 0 #000;
  --grade-again-bg: #7f1d1d;
  --grade-again-border: #dc2626;
  --grade-again-text: #fecaca;
  --grade-hard-bg: #713f12;
  --grade-hard-border: #ca8a04;
  --grade-hard-text: #fef08a;
  --grade-good-bg: #365314;
  --grade-good-border: #65a30d;
  --grade-good-text: #d9f99d;
  --grade-easy-bg: #164e63;
  --grade-easy-border: #0891b2;
  --grade-easy-text: #a5f3fc;
  --grade-interval: #94a3b8;
  --io-pill-border: #475569;
}

.landing * { box-sizing: border-box; }
.landing main { overflow-x: clip; }
.landing section[id] { scroll-margin-top: 84px; }
.landing h1, .landing h2, .landing h3 {
  font-family: "SF Pro Rounded", ui-rounded, "Nunito", "Varela Round", -apple-system, sans-serif;
}
.landing a { color: inherit; text-decoration: none; }
.landing button { font: inherit; color: inherit; cursor: pointer; }
.landing p { margin: 0; }
.landing blockquote { margin: 0; }
.landing hr { opacity: 1; }
.landing svg { display: block; }
.ic { display: inline-grid; place-items: center; }
.ic :deep(svg) { width: 100%; height: 100%; display: block; }
.wrap { max-width: 1180px; margin: 0 auto; padding: 0 28px; }

/* theme-aware screenshots & hero video */
.shot-dark { display: none; }
.landing.is-dark .shot-light { display: none; }
.landing.is-dark .shot-dark { display: block; }

/* nav */
.landing-nav {
  position: sticky;
  top: 0;
  z-index: 30;
  background: color-mix(in srgb, var(--bg) 84%, transparent);
  backdrop-filter: blur(16px);
}
.landing-nav:has(:deep(.language-menu)) {
  backdrop-filter: none;
}
.landing-nav .wrap {
  display: flex;
  align-items: center;
  gap: 26px;
  height: 72px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 800 21px/1 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif;
  color: var(--blue);
}
.brand img { width: 34px; height: 25px; flex-shrink: 0; }
.nav-links {
  display: flex;
  gap: 24px;
  font-weight: 600;
  font-size: 15px;
  color: var(--muted);
}
.nav-links a:hover { color: var(--ink); }
.nav-actions {
  margin-left: auto;
  display: flex;
  gap: 10px;
  align-items: center;
}
.theme-wrap { display: inline-flex; }
.lbtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: 46px;
  padding: 0 20px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 15px;
  border: 2px solid var(--ink);
  background: var(--s1);
  color: var(--ink);
  white-space: nowrap;
  transition: transform .15s;
}
.lbtn:hover { transform: translateY(-1px); }
.lbtn.blue { background: var(--blue); border-color: var(--blue); color: #fff; }
.lbtn.sm { height: 40px; padding: 0 16px; font-size: 14px; }
.theme-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid var(--line);
  background: var(--s1);
  display: grid;
  place-items: center;
  padding: 0;
}
.theme-btn span {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  box-shadow: inset -5px -2px 0 0 var(--ink);
}

/* Harmonize compact LanguagePicker with sunny navbar */
.nav-actions :deep(.language-trigger) {
  height: 40px;
  padding: 0 12px 0 9px;
  border-radius: 999px;
  border: 2px solid var(--line);
  background: var(--s1);
  color: var(--ink);
  font-size: 13.5px;
  font-weight: 650;
}
.nav-actions :deep(.language-trigger:hover) {
  border-color: var(--ink);
}

/* hero */
.hero {
  display: grid;
  grid-template-columns: 1.02fr .98fr;
  gap: 40px;
  align-items: center;
  padding: 40px 0 70px;
}
.works {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 7px 14px 7px 8px;
  border-radius: 999px;
  background: var(--s1);
  border: 2px solid var(--line);
  font-size: 14px;
  font-weight: 650;
}
.works .icons { display: flex; gap: 2px; }
.works .icons .ic { width: 28px; height: 28px; padding: 5px; border-radius: 50%; background: var(--sky); color: var(--blue); }
.works .icons .ic:nth-child(2) { background: var(--lilac); color: #7c5cff; }
.works .icons .ic:nth-child(3) { background: var(--mint); color: #0f9f6e; }
.works .icons .ic:nth-child(4) { background: var(--lime); color: #5f8c0a; }
.works .icons .ic:nth-child(5) { background: var(--peach); color: #e1662a; }
.hero h1 {
  font-size: clamp(46px, 6.4vw, 80px);
  line-height: 1;
  letter-spacing: -.035em;
  margin: 24px 0 22px;
  font-weight: 800;
}
.hero h1 .hl {
  position: relative;
  white-space: nowrap;
  color: var(--blue);
  isolation: isolate;
}
.hero h1 .hl::after {
  content: "";
  position: absolute;
  left: -2%;
  right: -2%;
  bottom: .02em;
  height: .26em;
  background: var(--sun);
  z-index: -1;
  border-radius: 6px;
  transform: rotate(-1.5deg);
}
.hero .lede { font-size: 20px; color: var(--muted); max-width: 520px; }
.stores {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin: 30px 0 26px;
}
.store-badge {
  display: inline-flex;
  align-items: center;
  line-height: 0;
  border-radius: 8px;
  transition: opacity .15s;
}
.store-badge:hover { opacity: .88; }
.store-badge img { display: block; height: 50px; width: auto; }
.store {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 50px;
  padding: 0 18px 0 14px;
  border-radius: 9px;
  background: var(--s1);
  color: var(--ink);
  border: 1.5px solid var(--ink);
  text-align: left;
  transition: opacity .15s, background .15s;
}
.store:hover { background: var(--s2); }
.store .ic { width: 22px; height: 22px; }
.store small { display: block; font-size: 10.5px; line-height: 1.1; opacity: .78; }
.store b { display: block; font-size: 16px; line-height: 1.15; }
.store.ghost { background: var(--s1); color: var(--ink); border-color: var(--ink); }
.score { display: flex; align-items: center; gap: 14px; }
.score .num { font: 800 42px/1 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif; letter-spacing: -.03em; }
.stars { display: flex; gap: 2px; color: #ffb400; }
.stars .ic { width: 19px; height: 19px; }
.score small { display: block; color: var(--muted); font-size: 14px; font-weight: 600; }

.scene { position: relative; height: 662px; }
.blob { position: absolute; inset: 40px 30px 30px; border-radius: 44% 56% 52% 48%/50% 44% 56% 50%; background: var(--sky); }
.phone {
  position: absolute;
  left: 50%;
  top: 14px;
  transform: translateX(-50%);
  width: 302px;
  border-radius: 52px;
  background: #0b0d14;
  padding: 10px;
  box-shadow: var(--shadow), 0 0 0 2px #2b2f3d inset;
  z-index: 2;
}
.screen { position: relative; width: 100%; aspect-ratio: 604/1312; border-radius: 42px; background: #f1f5f9; overflow: hidden; }
.landing.is-dark .screen { background: #1e293c; }
.screen video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sticker {
  position: absolute;
  z-index: 3;
  background: var(--s1);
  border: 2px solid var(--ink);
  border-radius: 20px;
  padding: 14px 16px;
  box-shadow: var(--hard);
  width: 206px;
}
.sticker .t { display: block; font-size: 11px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); margin-bottom: 5px; }
.sticker .q { font: 700 16px/1.25 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif; }
.sticker .a { font-size: 13.5px; color: var(--muted); margin-top: 6px; }
.s1 { left: -34px; top: 52px; transform: rotate(-7deg); background: var(--peach); }
.s2 { right: -28px; top: 36px; transform: rotate(6deg); width: 174px; background: var(--lilac); text-align: center; }
.s2 .q { font-size: 28px; }
.s3 { left: -24px; bottom: 106px; transform: rotate(5deg); width: 180px; background: var(--mint); }
.s4 {
  right: -26px;
  bottom: 158px;
  transform: rotate(-4deg);
  width: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 14px;
  background: var(--sun);
  color: #18213a;
  padding: 11px 16px;
}
.s4 .ic { width: 20px; height: 20px; }

/* devices — warm sunlit notebook grid in light, cool night grid in dark */
.stage-wrap { max-width: 1320px; margin: 0 auto; padding: 0 28px; }
.stage {
  border-radius: 40px;
  background:
    linear-gradient(to right, rgba(24, 33, 58, .055) 1px, transparent 1px) 0 0/24px 24px,
    linear-gradient(to bottom, rgba(24, 33, 58, .055) 1px, transparent 1px) 0 0/24px 24px,
    radial-gradient(circle at 14% 16%, rgba(251, 146, 60, .44), transparent 54%),
    radial-gradient(circle at 86% 86%, rgba(250, 204, 21, .36), transparent 52%),
    #fffdf9;
  border: 1.5px solid rgba(180, 83, 9, .14);
  box-shadow: 0 22px 54px rgba(24, 33, 58, .06), inset 0 1px 0 rgba(255, 255, 255, .85);
  padding: 52px 28px 36px;
  position: relative;
  overflow: hidden;
}
.landing.is-dark .stage {
  background:
    linear-gradient(to right, rgba(148, 163, 184, .085) 1px, transparent 1px) 0 0/24px 24px,
    linear-gradient(to bottom, rgba(148, 163, 184, .085) 1px, transparent 1px) 0 0/24px 24px,
    radial-gradient(circle at 16% 18%, rgba(56, 189, 248, .16), transparent 52%),
    radial-gradient(circle at 86% 85%, rgba(167, 139, 250, .14), transparent 50%),
    #121829;
  border-color: rgba(255, 255, 255, .09);
  box-shadow: 0 26px 64px rgba(0, 0, 0, .45), inset 0 1px 0 rgba(255, 255, 255, .06);
}
.stage::before {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 66px;
  transform: translateX(-50%);
  width: 88%;
  height: 120px;
  border-radius: 50%;
  pointer-events: none;
  background: radial-gradient(ellipse at center, rgba(15, 23, 42, .08) 0%, transparent 70%);
}
.landing.is-dark .stage::before {
  background: radial-gradient(ellipse at center, rgba(56, 189, 248, .09) 0%, transparent 72%);
}
.lineup { position: relative; display: flex; align-items: flex-end; justify-content: center; gap: 18px; }
.dev {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 0 0 auto;
  border: 0;
  background: transparent;
  padding: 0;
  transition: transform .22s cubic-bezier(.22, 1, .36, 1);
}
.dev:hover { transform: translateY(-5px); }
.bezel {
  position: relative;
  background: #11131a;
  box-shadow: 0 20px 38px -12px rgba(15, 23, 42, .28), 0 4px 10px -2px rgba(15, 23, 42, .12), 0 0 0 1.5px #4a5162;
}
.landing.is-dark .bezel {
  box-shadow: 0 22px 44px -10px rgba(0, 0, 0, .65), 0 0 0 1.5px #475269;
}
.dev-scr {
  position: relative;
  overflow: hidden;
  background: #f4f6fb;
  color: #18213a;
  aspect-ratio: var(--ar);
  box-shadow: inset 0 0 0 .5px rgba(255, 255, 255, .12);
}
.landing.is-dark .dev-scr { background: #121726; color: #f2f4fb; }
.dev-scr img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: top center; }

.dev-phone .bezel { width: 136px; padding: 4.5px; border-radius: 24px; background: linear-gradient(145deg, #1a1d26, #0b0d13); }
.dev-phone .dev-scr { --ar: 1206/2622; border-radius: 19.5px; }
.dev-phone .bezel::before { content: ""; position: absolute; left: 50%; top: 8.5px; width: 27px; height: 7px; border-radius: 999px; background: #07080b; transform: translateX(-50%); z-index: 3; }

.dev-tablet .bezel { width: 214px; padding: 6px; border-radius: 18px; background: linear-gradient(145deg, #191c25, #0b0d13); }
.dev-tablet .dev-scr { --ar: 2064/2752; border-radius: 12px; }
.dev-tablet .bezel::before { content: ""; position: absolute; left: 50%; top: 2px; width: 2.5px; height: 2.5px; border-radius: 50%; background: #363e52; transform: translateX(-50%); z-index: 3; }

.dev-mac .bezel { width: 348px; border-radius: 14px 14px 0 0; padding: 7px 7px 11px; background: linear-gradient(160deg, #1a1d26, #0c0e14); }
.dev-mac .dev-scr { --ar: 16/10; border-radius: 7px; }
.mac-base {
  width: 388px;
  height: 12px;
  border-radius: 0 0 12px 12px;
  background: linear-gradient(180deg, #d8dde6 0%, #adb4c0 65%, #8c94a3 100%);
  box-shadow: 0 16px 28px -10px rgba(15, 23, 42, .35), inset 0 1px 0 rgba(255, 255, 255, .75);
  position: relative;
}
.landing.is-dark .mac-base {
  background: linear-gradient(180deg, #5b6476 0%, #3c4454 65%, #2a303d 100%);
  box-shadow: 0 18px 34px -8px rgba(0, 0, 0, .7), inset 0 1px 0 rgba(255, 255, 255, .22);
}
.mac-base::before { content: ""; position: absolute; left: 50%; top: 0; width: 60px; height: 4.5px; transform: translateX(-50%); background: rgba(15, 23, 42, .26); border-radius: 0 0 5px 5px; }

.dev-android .bezel { width: 132px; padding: 4px; border-radius: 16px; background: linear-gradient(145deg, #1d212b, #0b0d13); }
.dev-android .dev-scr { --ar: 1080/2400; border-radius: 12px; }
.dev-android .bezel::before { content: ""; position: absolute; left: 50%; top: 7px; width: 4.5px; height: 4.5px; border-radius: 50%; background: #0a0c10; box-shadow: 0 0 0 .75px rgba(255, 255, 255, .14); transform: translateX(-50%); z-index: 3; }

.dev-web .bezel {
  width: 258px;
  border-radius: 14px;
  padding: 0;
  background: var(--s1);
  box-shadow: 0 20px 38px -12px rgba(15, 23, 42, .20), 0 4px 10px -2px rgba(15, 23, 42, .08), 0 0 0 1px rgba(24, 33, 58, .12);
}
.landing.is-dark .dev-web .bezel {
  box-shadow: 0 22px 44px -10px rgba(0, 0, 0, .62), 0 0 0 1px rgba(255, 255, 255, .12);
}
.dev-web .bar { height: 24px; display: flex; align-items: center; gap: 4.5px; padding: 0 9px; border-bottom: 1px solid var(--line); }
.dev-web .bar i { width: 6.5px; height: 6.5px; border-radius: 50%; background: #ff5f57; }
.dev-web .bar i:nth-child(2) { background: #febc2e; }
.dev-web .bar i:nth-child(3) { background: #28c840; }
.dev-web .bar span { margin-left: 6px; flex: 1; height: 14px; border-radius: 5px; background: var(--s2); font: 600 8.5px/14px -apple-system, sans-serif; color: var(--muted); padding-left: 7px; text-align: left; }
.dev-web .dev-scr { border-radius: 0 0 13px 13px; --ar: 16/10; box-shadow: none; }

.dev-cap {
  margin-top: 20px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px 7px 10px;
  border-radius: 999px;
  background: var(--s1);
  border: 1.5px solid rgba(24, 33, 58, .14);
  font-weight: 700;
  font-size: 13.5px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, .06);
}
.landing.is-dark .dev-cap { border-color: rgba(255, 255, 255, .14); box-shadow: 0 2px 10px rgba(0, 0, 0, .35); }
.dev-cap .ic { width: 17px; height: 17px; }
.dev-store { margin-top: 6px; font-weight: 600; color: var(--muted); font-size: 12.5px; }

/* section heads */
.head { text-align: center; max-width: 740px; margin: 0 auto 44px; }
.head h2 { font-size: clamp(36px, 4.6vw, 56px); line-height: 1.03; letter-spacing: -.035em; margin: 0 0 14px; font-weight: 800; }
.head p { color: var(--muted); font-size: 19px; }
.eyebrow { display: inline-block; font-weight: 800; font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: var(--blue); margin-bottom: 12px; }
section.block { padding: 110px 0 0; }

/* feature grid */
.grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 18px; }
.bento-card {
  border-radius: 32px;
  padding: 30px;
  background: var(--s1);
  border: 2px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow: hidden;
}
.bento-card h3 { font-size: 28px; line-height: 1.1; letter-spacing: -.02em; margin: 0; font-weight: 800; }
.bento-card p.d { color: var(--muted); }
.pill {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border-radius: 999px;
  font-weight: 750;
  font-size: 13px;
  background: var(--s1);
  border: 2px solid var(--line);
}
.pill .ic { width: 16px; height: 16px; }
.span6 { grid-column: span 6; }
.span3 { grid-column: span 3; }
.bg-sky { background: var(--sky); border-color: transparent; }
.bg-mint { background: var(--mint); border-color: transparent; }
.bg-lilac { background: var(--lilac); border-color: transparent; }
.bg-peach { background: var(--peach); border-color: transparent; }
.bg-rose { background: var(--rose); border-color: transparent; }
.bg-lime { background: var(--lime); border-color: transparent; }
.bento-card.wide { display: grid; grid-template-columns: .8fr 1.2fr; gap: 36px; align-items: center; }
.grid .bento-card.src-card { grid-template-columns: .75fr 1.25fr; }
.grid .bento-card.srs-card { grid-template-columns: 1.2fr .8fr; }
.srs-card > .inner { order: -1; }
.bento-card.src-card h3, .bento-card.srs-card h3 { font-size: clamp(32px, 3.4vw, 44px); line-height: 1.04; margin: 16px 0 12px; }
.bento-card .inner { background: var(--s1); border-radius: 24px; padding: 22px; border: 2px solid var(--ink); box-shadow: var(--hard); }
.srcs { display: flex; flex-wrap: wrap; gap: 8px; margin: 22px 0 24px; }
.src { display: inline-flex; align-items: center; gap: 7px; background: var(--s1); border-radius: 12px; padding: 8px 12px; font-weight: 650; font-size: 14px; border: 2px solid var(--line); }
.src .ic { width: 17px; height: 17px; color: var(--blue); }

/* sources paper & wires */
.gen-stage { display: grid; grid-template-columns: 1fr 64px 1fr; align-items: center; background: var(--s1); border: 2px solid var(--ink); border-radius: 28px; padding: 26px; box-shadow: var(--hard); }
.paper { background: #fffdf8; color: #222; border: 2px solid var(--ink); border-radius: 18px; padding: 18px 18px 12px; font: 12.5px/1.5 Georgia, "Times New Roman", serif; box-shadow: 0 5px 0 var(--ink); transform: rotate(-2deg); }
.paper-meta { display: flex; align-items: center; gap: 6px; font: 700 10px/1 -apple-system, sans-serif; color: #8a8f9c; margin-bottom: 10px; }
.paper-meta .ic { width: 14px; height: 14px; }
.paper h4 { font-size: 17px; line-height: 1.2; margin: 0 0 8px; font-weight: 700; }
.paper p { margin: 0 0 8px; }
.paper mark { background: #ffe27a; padding: 0 2px; border-radius: 3px; color: inherit; }
.paper-name { display: block; text-align: center; font-weight: 700; font-size: 13px; color: var(--muted); margin-top: 14px; }
.wires { width: 64px; height: 250px; overflow: visible; }
.wires path { fill: none; stroke: var(--blue); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 1 7; }
.wires circle { fill: var(--blue); }
.gen { display: flex; flex-direction: column; gap: 16px; }
.gcard { background: var(--s1); border: 2px solid var(--ink); border-radius: 18px; padding: 13px 15px; box-shadow: 0 4px 0 var(--ink); }
.gcard:nth-child(1) { background: var(--sun); color: #18213a; transform: rotate(1.5deg); }
.gcard:nth-child(2) { background: var(--mint); }
.gcard:nth-child(3) { background: var(--peach); transform: rotate(-1.5deg); }
.gcard .t { display: block; font-size: 10px; font-weight: 800; letter-spacing: .07em; text-transform: uppercase; opacity: .65; margin-bottom: 5px; }
.gcard .q { font: 700 15px/1.3 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif; }
.gcard .a { font-size: 13px; margin-top: 8px; padding-top: 7px; border-top: 1.5px dashed #18213a33; color: var(--muted); }
.gcard:nth-child(1) .q .clz { background: #fff; padding: 0 6px; border-radius: 6px; }

/* study demo */
.study { display: flex; flex-direction: column; gap: 14px; }
.study-top { display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; color: var(--muted); }
.study-tag { color: var(--blue); }
.study-card {
  min-height: 184px;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 10px;
  transition: opacity .16s ease, transform .18s ease;
}
.study.is-switching .study-card { opacity: 0; transform: translateY(-6px); }
.study-q { font: 700 23px/1.3 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif; }
.study-a-wrap {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows .36s cubic-bezier(.22, 1, .36, 1), opacity .28s ease .08s;
}
.study.is-revealed .study-a-wrap { grid-template-rows: 1fr; opacity: 1; }
.study-a { overflow: hidden; }
.study-a-inner { transform: translateY(12px); transition: transform .36s cubic-bezier(.22, 1, .36, 1) .06s; }
.study.is-revealed .study-a-inner { transform: translateY(0); }
.study-a hr { border: 0; border-top: 2px dashed var(--line); margin: 18px 0; }
.study-a p { color: var(--muted); }
.study-actions { position: relative; display: grid; align-items: end; justify-items: center; min-height: 100px; padding-bottom: 2px; overflow: hidden; }
.study-show, .study-grades { grid-area: 1/1; }
.study-show {
  align-self: center;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  max-width: 340px;
  padding: 14px 20px;
  border-radius: 999px;
  background: var(--s1);
  color: var(--ink);
  border: 1px solid #94a3b8;
  font-size: 16px;
  font-weight: 600;
  opacity: 1;
  transform: translateY(0) scale(1);
  transition: background .15s, opacity .2s ease, transform .22s cubic-bezier(.22, 1, .36, 1);
}
.study-show:hover { background: var(--s2); }
.study.is-revealed .study-show { opacity: 0; transform: translateY(10px) scale(.97); pointer-events: none; }
.study-eye { width: 22px; height: 22px; flex: 0 0 auto; }
.study-grades {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  width: 100%;
  opacity: 0;
  transform: translateY(28px);
  pointer-events: none;
  transition: opacity .24s ease, transform .36s cubic-bezier(.22, 1, .36, 1);
}
.study.is-revealed .study-grades {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
  transition: opacity .26s ease .07s, transform .4s cubic-bezier(.22, 1, .36, 1) .04s;
}
.grade-col { display: flex; flex-direction: column; align-items: stretch; min-width: 0; transform: translateY(12px); transition: transform .38s cubic-bezier(.22, 1, .36, 1); }
.study.is-revealed .grade-col { transform: translateY(0); }
.study.is-revealed .grade-col:nth-child(2) { transition-delay: .035s; }
.study.is-revealed .grade-col:nth-child(3) { transition-delay: .07s; }
.study.is-revealed .grade-col:nth-child(4) { transition-delay: .105s; }
.study.is-instant .study-a-wrap,
.study.is-instant .study-a-inner,
.study.is-instant .study-show,
.study.is-instant .study-grades,
.study.is-instant .grade-col { transition: none !important; }
.grade-interval { height: 18px; margin-bottom: 6px; text-align: center; color: var(--grade-interval); font-size: 12px; font-weight: 500; line-height: 18px; }
.grade {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 68px;
  margin: 0 0 4px;
  padding: 10px 6px 12px;
  border-radius: 20px;
  border: 1px solid transparent;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.15;
  transform: translateY(0);
  transition: transform .1s ease, box-shadow .1s ease;
}
.grade:active { transform: translateY(4px); }
.grade-face { width: 20px; height: 20px; fill: currentColor; fill-rule: evenodd; }
.grade.again { background: var(--grade-again-bg); border-color: var(--grade-again-border); color: var(--grade-again-text); box-shadow: 0 4px 0 var(--grade-again-border); }
.grade.again:active { box-shadow: 0 0 0 var(--grade-again-border); }
.grade.hard { background: var(--grade-hard-bg); border-color: var(--grade-hard-border); color: var(--grade-hard-text); box-shadow: 0 4px 0 var(--grade-hard-border); }
.grade.hard:active { box-shadow: 0 0 0 var(--grade-hard-border); }
.grade.good { background: var(--grade-good-bg); border-color: var(--grade-good-border); color: var(--grade-good-text); box-shadow: 0 4px 0 var(--grade-good-border); }
.grade.good:active { box-shadow: 0 0 0 var(--grade-good-border); }
.grade.easy { background: var(--grade-easy-bg); border-color: var(--grade-easy-border); color: var(--grade-easy-text); box-shadow: 0 4px 0 var(--grade-easy-border); }
.grade.easy:active { box-shadow: 0 0 0 var(--grade-easy-border); }

/* quiz demo */
.quiz-progress { display: flex; gap: 6px; margin-bottom: 16px; }
.quiz-progress span { flex: 1; height: 7px; border-radius: 7px; background: var(--line); overflow: hidden; }
.quiz-progress span i { display: block; width: 100%; height: 100%; border-radius: 7px; background: #10b981; transform-origin: left; transform: scaleX(0); transition: transform .38s cubic-bezier(.22, 1, .36, 1); }
.quiz-progress span.on i { transform: scaleX(1); }
.quiz-stage { transition: opacity .2s ease, transform .24s cubic-bezier(.22, 1, .36, 1); }
.quiz-stage.is-leaving { opacity: 0; transform: translateX(-16px); }
.quiz-stage.is-entering { opacity: 0; transform: translateX(16px); transition: none; }
.quiz-q { font: 700 18px/1.35 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif; margin-bottom: 16px; }
.quiz-options { display: grid; gap: 8px; }
.quiz-options button {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 12px;
  border-radius: 14px;
  border: 2px solid var(--line);
  background: var(--s1);
  text-align: left;
  font-size: 15px;
  font-weight: 600;
  transition: border-color .18s ease, background-color .2s ease, color .2s ease, opacity .22s ease, transform .18s cubic-bezier(.22, 1, .36, 1);
}
.quiz-options button:not(:disabled):hover { border-color: var(--ink); transform: translateY(-1px); }
.quiz-options.is-answered button:not(.is-correct):not(.is-wrong) { opacity: .55; }
.quiz-letter { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 800; background: var(--s2); flex: 0 0 auto; transition: background-color .2s ease, color .2s ease; }
.quiz-options .is-correct { border-color: #10b981; background: #d7f5e4; color: #0b5e3a; animation: quizPop .34s cubic-bezier(.22, 1, .36, 1); }
.quiz-options .is-correct .quiz-letter { background: #10b981; color: #fff; }
.quiz-options .is-wrong { border-color: #ef4444; background: #ffe0e0; color: #8a1c22; animation: quizShake .34s ease; }
.quiz-options .is-wrong .quiz-letter { background: #ef4444; color: #fff; }
.landing.is-dark .quiz-options .is-correct { background: #173d36; color: #a7f3d0; }
.landing.is-dark .quiz-options .is-wrong { background: #4a2230; color: #fecaca; }
.quiz-options button:disabled { cursor: default; }
.quiz-foot-wrap { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows .34s cubic-bezier(.22, 1, .36, 1), opacity .26s ease .06s; }
.quiz-foot-wrap.is-open { grid-template-rows: 1fr; opacity: 1; }
.quiz-foot-clip { overflow: hidden; }
.quiz-foot { display: flex; gap: 12px; align-items: center; padding-top: 14px; transform: translateY(12px); transition: transform .34s cubic-bezier(.22, 1, .36, 1) .04s; }
.quiz-foot-wrap.is-open .quiz-foot { transform: translateY(0); }
.quiz-why { flex: 1; font-size: 13.5px; color: var(--muted); }
.quiz-next { border: 2px solid var(--ink); background: var(--s1); border-radius: 999px; padding: 7px 14px; font-weight: 700; font-size: 13px; white-space: nowrap; }
.quiz-next:hover { background: var(--s2); }
@keyframes quizPop { 0% { transform: scale(1); } 45% { transform: scale(1.025); } 100% { transform: scale(1); } }
@keyframes quizShake { 0%, 100% { transform: translateX(0); } 22% { transform: translateX(-5px); } 50% { transform: translateX(5px); } 78% { transform: translateX(-3px); } }

/* image occlusion */
.io-card { display: flex; flex-direction: column; align-items: center; width: 100%; }
.io-shell { width: 100%; border-radius: 14px; overflow: hidden; background: #fff; border: 1px solid var(--line); line-height: 0; }
.io-frame { position: relative; display: block; width: 100%; line-height: 0; }
.io-frame img { display: block; width: 100%; height: auto; }
.io-masks { position: absolute; inset: 0; }
.io-mask {
  -webkit-appearance: none;
  appearance: none;
  position: absolute;
  display: block;
  margin: 0;
  padding: 0;
  min-width: 0;
  min-height: 0;
  font-size: 0;
  line-height: 0;
  border-radius: 5px;
  cursor: pointer;
  transition: opacity .16s ease, background-color .16s ease, border-color .16s ease;
}
.io-mask.target { background: #a7f3d0; border: 1px solid #34d399; }
.io-mask.other { background: #fde68a; border: 1px solid #fbbf24; }
.io-mask.is-open { background: transparent; border-color: transparent; }
.io-mask.is-open:hover { border: 1px dashed rgba(100, 116, 139, .55); background: rgba(148, 163, 184, .08); }
.io-toggle { display: block; margin: 14px auto 0; line-height: 1.2; padding: 8px 16px; border-radius: 999px; border: 1px solid var(--io-pill-border); background: transparent; color: var(--ink); font-size: 14px; font-weight: 500; }
.io-toggle:hover { background: var(--s2); }

/* Ask AI */
.bubbles { display: flex; flex-direction: column; gap: 9px; }
.bubbles.ai-live { min-height: 242px; transition: opacity .42s ease; }
.bubbles.ai-live.is-fading { opacity: 0; }
.bubble { max-width: 92%; padding: 10px 14px; border-radius: 18px; font-size: 14.5px; line-height: 1.42; animation: bubbleIn .26s cubic-bezier(.22, 1, .36, 1); }
@keyframes bubbleIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.bubble.me { align-self: flex-end; background: var(--blue); color: #fff; border-bottom-right-radius: 6px; }
.bubble.ai { align-self: flex-start; background: var(--s2); border-bottom-left-radius: 6px; }
.bubble.ai-thinking { display: inline-flex; align-items: center; gap: 8px; padding: 9px 14px; color: var(--muted); font-weight: 650; font-size: 13.5px; }
.ai-think-ic { width: 16px; height: 16px; color: var(--blue); display: grid; place-items: center; animation: aiSpin 2.4s ease-in-out infinite; }
.ai-think-ic svg { width: 100%; height: 100%; }
.ai-think-label {
  background: linear-gradient(90deg, var(--muted) 0%, var(--ink) 45%, var(--muted) 90%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: aiShimmer 1.5s linear infinite;
}
.ai-think-dots { display: inline-flex; gap: 3px; align-items: center; }
.ai-think-dots i { width: 4.5px; height: 4.5px; border-radius: 50%; background: var(--muted); animation: aiDot 1.2s ease-in-out infinite; }
.ai-think-dots i:nth-child(2) { animation-delay: .18s; }
.ai-think-dots i:nth-child(3) { animation-delay: .36s; }
.ai-cursor { display: inline-block; width: 2px; height: 1em; margin-left: 2px; vertical-align: -.14em; background: var(--blue); border-radius: 2px; animation: aiBlink .85s steps(2, start) infinite; }
@keyframes aiSpin { 0%, 100% { transform: rotate(0deg) scale(1); } 50% { transform: rotate(180deg) scale(1.14); } }
@keyframes aiShimmer { 0% { background-position: 150% 0; } 100% { background-position: -50% 0; } }
@keyframes aiDot { 0%, 80%, 100% { opacity: .28; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
@keyframes aiBlink { to { opacity: 0; } }

/* iOS Study time odometer card */
.study-time {
  margin: auto 0;
  padding: 22px 22px 20px;
  border-radius: 24px;
  background: #fff;
  border: 1px solid #cbd5e1;
  box-shadow: 0 10px 26px rgba(24, 33, 58, .06);
}
.landing.is-dark .study-time {
  background: #334155;
  border-color: rgba(148, 163, 184, .2);
  box-shadow: 0 12px 28px rgba(0, 0, 0, .24);
}
.st-label { margin-bottom: 14px; font-family: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 13.5px; font-weight: 700; line-height: 1.2; letter-spacing: .05em; text-transform: uppercase; color: #94a3b8; }
.st-value { display: flex; align-items: baseline; gap: 14px; margin-bottom: 14px; font-variant-numeric: tabular-nums; }
.st-part { display: inline-flex; align-items: baseline; gap: 2px; font-size: clamp(50px, 4.6vw, 66px); font-weight: 700; line-height: 1.08; letter-spacing: -.03em; color: #1e293d; }
.landing.is-dark .st-part { color: #f1f5fa; }
.st-digits { display: inline-flex; align-items: center; }
.st-slot {
  position: relative;
  display: inline-block;
  width: .62em;
  height: 1.08em;
  overflow: hidden;
  transform: translateY(.06em);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 13%, #000 87%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, #000 13%, #000 87%, transparent 100%);
}
.st-reel { display: flex; flex-direction: column; align-items: center; transform: translateY(0); will-change: transform; }
.st-reel.is-rolling { transition: transform .36s cubic-bezier(.22, 1, .36, 1); transform: translateY(-50%); }
.st-cell { height: 1.08em; line-height: 1.08em; display: flex; align-items: center; justify-content: center; }
.st-unit { font-size: clamp(24px, 2.2vw, 30px); font-weight: 600; line-height: 1; color: #94a3b8; }
.st-divider { height: 1px; background: #cbd5e1; margin-bottom: 14px; }
.landing.is-dark .st-divider { background: #64748b; }
.st-meta { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 14.5px; line-height: 1.3; color: #94a3b8; white-space: nowrap; }
.st-total { font-weight: 600; color: #1e293d; font-variant-numeric: tabular-nums; }
.landing.is-dark .st-total { color: #f1f5fa; }
.st-dot { color: #94a3b8; user-select: none; }

/* goals */
.tabs { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; margin-bottom: 28px; }
.tabs button { border: 2px solid var(--line); background: var(--s1); border-radius: 999px; padding: 10px 18px; font-weight: 700; font-size: 15px; }
.tabs button[aria-selected='true'] { background: var(--ink); color: var(--bg); border-color: var(--ink); }
.goal { display: grid; grid-template-columns: .9fr 1.1fr; gap: 34px; align-items: center; border-radius: 36px; padding: 40px; background: var(--lilac); }
.goal .fcard { background: var(--s1); border: 2px solid var(--ink); border-radius: 28px; padding: 30px; box-shadow: 0 8px 0 var(--ink); transform: rotate(-2deg); }
.fcard .t { font-size: 12px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
.fcard .q { font: 700 26px/1.25 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif; margin-top: 10px; }
.fcard .a { margin-top: 16px; padding-top: 14px; border-top: 2px dashed var(--line); color: var(--muted); }
.goal h3 { font-size: 34px; line-height: 1.08; letter-spacing: -.025em; margin: 0 0 12px; font-weight: 800; }
.goal > div:last-child p { margin-bottom: 20px; color: var(--muted); font-size: 18px; }
.goal blockquote { margin-bottom: 22px; padding: 18px 20px; border-radius: 20px; background: var(--s1); font-size: 16px; }
.goal blockquote cite { display: block; font-style: normal; font-weight: 700; font-size: 13.5px; color: var(--muted); margin-top: 8px; }
.g-peach { background: var(--peach); }
.g-mint { background: var(--mint); }
.g-sky { background: var(--sky); }

/* card types */
.types { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.type { display: flex; flex-direction: column; gap: 12px; }
.type .fcard { min-height: 228px; background: var(--s1); border: 2px solid var(--ink); box-shadow: var(--hard); padding: 22px; border-radius: 24px; display: flex; flex-direction: column; }
.type .fcard .q { font-size: 20px; }
.type .fcard .a { margin-top: auto; }
.type h3 { font-size: 19px; margin: 6px 4px 0; font-weight: 800; }
.type > p { margin: 0 4px; color: var(--muted); font-size: 15px; }
.clz { background: var(--sun); color: #18213a; padding: 0 6px; border-radius: 7px; }
.mini-occ-shell { border-radius: 12px; overflow: hidden; background: #fff; border: 1px solid var(--line); margin-top: 10px; line-height: 0; }
.mini-occ-photo { position: relative; display: block; width: 100%; line-height: 0; }
.mini-occ-photo img { display: block; width: 100%; height: auto; }
.mini-occ-photo i { position: absolute; display: block; border-radius: 3px; border: 1px solid #fbbf24; background: #fde68a; box-sizing: border-box; }
.mini-occ-photo i.tg { border-color: #34d399; background: #a7f3d0; }

/* proof — Option 3: Split Header w/ Tilted 4.7 Sticker + Dual-Row Review Wall */
.reviews-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 28px; flex-wrap: wrap; margin-bottom: 32px; }
.reviews-head-copy { max-width: 620px; }
.reviews-head-copy h2 { font-size: clamp(34px, 4.5vw, 52px); line-height: 1.04; letter-spacing: -.035em; margin: 0 0 12px; font-weight: 800; }
.reviews-head-copy p { font-size: 18.5px; color: var(--muted); }
.score-sticker {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 24px;
  border-radius: 24px;
  background: var(--sun);
  color: #18213a;
  border: 2px solid #18213a;
  box-shadow: var(--hard);
  transform: rotate(2deg);
  flex-shrink: 0;
}
.score-sticker .n { font: 800 56px/.88 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif; letter-spacing: -.045em; }
.score-sticker .stars { color: #18213a; }
.score-sticker .stars .ic { width: 19px; height: 19px; }
.score-sticker strong { display: block; font-size: 15px; margin-top: 4px; line-height: 1.2; }
.score-sticker small { display: block; font-size: 13px; opacity: .75; font-weight: 650; }
.reviews-wall { display: grid; gap: 14px; }
.reviews {
  overflow: hidden;
  padding: 8px 0 12px;
  mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
}
.reviews-track { display: flex; width: max-content; animation: reviews 58s linear infinite; }
.reviews-rev .reviews-track { animation: reviewsRev 64s linear infinite; animation-delay: -18s; }
.reviews:hover .reviews-track, .reviews:focus-within .reviews-track { animation-play-state: paused; }
.review-group { display: flex; gap: 18px; padding-right: 18px; }
@keyframes reviews { to { transform: translateX(-50%); } }
@keyframes reviewsRev { from { transform: translateX(-50%); } to { transform: translateX(0); } }
.review {
  width: 332px;
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  border-radius: 22px;
  background: var(--s1);
  border: 2px solid var(--ink);
  padding: 18px 20px;
  box-shadow: var(--hard);
}
.review p { flex: 1; margin: 10px 0 14px; font-size: 15px; line-height: 1.45; }
.review-stars { display: flex; gap: 2px; color: #ffb400; }
.review-stars .ic { width: 16px; height: 16px; }
.review footer { display: flex; gap: 10px; align-items: center; font-size: 14px; }
.review footer strong { display: block; line-height: 1.2; }
.review footer small { color: var(--muted); }
.review-avatar { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; background: var(--lilac); flex-shrink: 0; }
.review:nth-child(3n+2) .review-avatar { background: var(--peach); }
.review:nth-child(3n) .review-avatar { background: var(--mint); }

/* faq */
.faq { max-width: 860px; margin: 0 auto; }
.faq-item { border-radius: 24px; background: var(--s1); border: 2px solid var(--line); margin-bottom: 12px; }
.faq-item[open] { border-color: var(--ink); }
.faq-item summary {
  list-style: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  font: 700 18px/1.3 "SF Pro Rounded", ui-rounded, -apple-system, sans-serif;
  cursor: pointer;
}
.faq-item summary::-webkit-details-marker { display: none; }
.faq-plus { width: 34px; height: 34px; border-radius: 50%; background: var(--sun); color: #18213a; display: grid; place-items: center; flex: 0 0 auto; transition: transform .2s; }
.faq-plus :deep(svg) { width: 18px; height: 18px; }
.faq-item[open] .faq-plus { transform: rotate(45deg); }
.faq-a { padding: 0 24px 8px; color: var(--muted); }
.faq-a p { margin-bottom: 14px; }
.faq-a a { color: var(--blue); font-weight: 650; }
.faq-a a:hover { text-decoration: underline; }

/* download */
.download {
  margin-top: 110px;
  border-radius: 44px;
  background: var(--blue);
  color: #fff;
  padding: 60px;
  display: grid;
  grid-template-columns: 1.2fr .8fr;
  gap: 30px;
  align-items: center;
  position: relative;
  overflow: hidden;
}
.download h2 { font-size: clamp(40px, 5vw, 64px); line-height: 1; letter-spacing: -.04em; margin: 0 0 14px; font-weight: 800; }
.download p { font-size: 19px; opacity: .9; }
.download .store.ghost { background: transparent; color: #fff; border-color: rgba(255, 255, 255, .78); }
.download .store.ghost:hover { background: rgba(255, 255, 255, .12); }
.dl-list { display: grid; gap: 10px; }
.dl-list span { display: flex; align-items: center; gap: 12px; background: #ffffff1f; border-radius: 16px; padding: 12px 16px; font-weight: 700; }
.dl-list .ic { width: 22px; height: 22px; }

/* footer */
footer.site { padding: 56px 0 40px; color: var(--muted); font-size: 14.5px; }
footer.site .wrap { display: flex; gap: 20px; align-items: center; flex-wrap: wrap; }
footer.site nav { margin-left: auto; display: flex; gap: 18px; flex-wrap: wrap; }
footer.site nav a:hover { color: var(--ink); }

@media (max-width: 1290px) {
  .lineup { justify-content: flex-start; overflow-x: auto; scroll-snap-type: x mandatory; padding: 30px 10px 12px; margin: -30px -10px 0; }
  .dev { scroll-snap-align: center; }
}
@media (max-width: 1020px) {
  .hero { grid-template-columns: 1fr; }
  .span3 { grid-column: span 6; }
  .bento-card.wide, .goal, .download, .grid .bento-card.src-card, .grid .bento-card.srs-card { grid-template-columns: 1fr; }
  .srs-card > .inner { order: 0; }
  .types { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 640px) {
  .landing { font-size: 15.5px; }
  .wrap { padding: 0 18px; }
  .landing-nav .wrap { gap: 10px; height: 64px; }
  .brand { font-size: 19px; gap: 8px; }
  .brand img { width: 30px; height: 22px; }
  .nav-links, .nav-actions > .lbtn:not(.blue) { display: none; }
  .nav-actions { gap: 7px; }
  .lbtn.sm { height: 36px; padding: 0 13px; font-size: 13.5px; }
  .theme-btn { width: 36px; height: 36px; }
  .nav-actions :deep(.language-trigger) { height: 36px; padding: 0 9px; gap: 5px; }
  .nav-actions :deep(.language-trigger > span:not(.language-emoji)) { display: none; }
  section.block { padding: 68px 0 0; }
  .head { margin-bottom: 28px; }
  .head h2 { font-size: clamp(30px, 8.2vw, 40px); }
  .head p { font-size: 16.5px; }
  .hero { gap: 28px; padding: 18px 0 36px; }
  .works { font-size: 13px; padding: 6px 12px 6px 7px; gap: 8px; }
  .works .icons .ic { width: 24px; height: 24px; padding: 4px; }
  .hero h1 { font-size: clamp(38px, 10.5vw, 52px); margin: 18px 0 16px; }
  .hero .lede { font-size: 17px; }
  .stores { gap: 10px; margin: 22px 0 20px; }
  .store-badge img { height: 44px; }
  .store { height: 44px; padding: 0 15px 0 12px; gap: 8px; }
  .store .ic { width: 20px; height: 20px; }
  .store small { font-size: 10px; }
  .store b { font-size: 15px; }
  .score .num { font-size: 36px; }
  .scene { height: 518px; margin: 0; }
  .blob { inset: 24px 12px 16px; }
  .phone { top: 8px; width: 254px; border-radius: 44px; padding: 8px; transform: translateX(-50%); }
  .screen { border-radius: 36px; }
  .sticker { display: none; }
  .stage-wrap { padding: 0 14px; }
  .stage { border-radius: 28px; padding: 28px 14px 22px; }
  .lineup { gap: 14px; padding: 16px 8px 12px; margin: -16px -8px 0; }
  .dev-phone .bezel { width: 108px; padding: 3.5px; border-radius: 20px; }
  .dev-phone .dev-scr { border-radius: 16.5px; }
  .dev-phone .bezel::before { top: 6.5px; width: 22px; height: 5.5px; }
  .dev-tablet .bezel { width: 162px; padding: 4.5px; border-radius: 14px; }
  .dev-tablet .dev-scr { border-radius: 9.5px; }
  .dev-mac .bezel { width: 246px; padding: 5px 5px 8px; border-radius: 11px 11px 0 0; }
  .dev-mac .dev-scr { border-radius: 5px; }
  .mac-base { width: 274px; height: 9px; border-radius: 0 0 9px 9px; }
  .mac-base::before { width: 44px; height: 3.5px; }
  .dev-android .bezel { width: 104px; padding: 3.5px; border-radius: 14px; }
  .dev-android .dev-scr { border-radius: 10.5px; }
  .dev-web .bezel { width: 196px; border-radius: 11px; }
  .dev-web .bar { height: 20px; padding: 0 7px; }
  .dev-web .bar i { width: 5.5px; height: 5.5px; }
  .dev-web .bar span { height: 12px; line-height: 12px; font-size: 7.5px; }
  .dev-cap { margin-top: 14px; padding: 5px 11px 5px 8px; font-size: 12.5px; }
  .dev-store { font-size: 11.5px; }
  .bento-card { padding: 20px 18px; border-radius: 24px; gap: 14px; }
  .bento-card.wide { gap: 20px; }
  .bento-card h3, .bento-card.src-card h3, .bento-card.srs-card h3 { font-size: 26px; margin: 8px 0 8px; }
  .bento-card .inner { padding: 16px; border-radius: 20px; }
  .gen-stage { grid-template-columns: 1fr; padding: 16px; gap: 20px; border-radius: 22px; }
  .paper { transform: none; padding: 14px; }
  .gcard:nth-child(1), .gcard:nth-child(3) { transform: none; }
  .wires { display: none; }
  .study-time { padding: 18px; border-radius: 20px; }
  .st-part { font-size: 46px; }
  .st-unit { font-size: 22px; }
  .st-meta { font-size: 13.5px; }
  .tabs { gap: 6px; margin-bottom: 20px; }
  .tabs button { padding: 8px 14px; font-size: 14px; }
  .goal { padding: 22px 18px; border-radius: 26px; gap: 22px; }
  .goal .fcard { padding: 22px 20px; border-radius: 22px; transform: none; }
  .fcard .q { font-size: 22px; }
  .goal h3 { font-size: 28px; }
  .goal > div:last-child p { font-size: 16px; margin-bottom: 16px; }
  .goal blockquote { padding: 14px 16px; font-size: 15px; }
  .types { grid-template-columns: 1fr; gap: 16px; }
  .type .fcard { min-height: auto; padding: 20px; border-radius: 22px; }
  .reviews-head { gap: 18px; margin-bottom: 22px; }
  .reviews-head-copy h2 { font-size: clamp(30px, 8.2vw, 40px); }
  .reviews-head-copy p { font-size: 16px; }
  .score-sticker { padding: 14px 18px; border-radius: 20px; transform: rotate(1deg); }
  .score-sticker .n { font-size: 46px; }
  .reviews {
    mask-image: linear-gradient(90deg, transparent, #000 3%, #000 97%, transparent);
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 3%, #000 97%, transparent);
  }
  .review-group { gap: 12px; padding-right: 12px; }
  .review { width: 278px; padding: 16px 18px; border-radius: 20px; }
  .faq-item { border-radius: 20px; margin-bottom: 10px; }
  .faq-item summary { padding: 16px 18px; font-size: 16.5px; gap: 12px; }
  .faq-plus { width: 30px; height: 30px; }
  .faq-a { padding: 0 18px 6px; font-size: 15px; }
  .download { margin-top: 64px; padding: 28px 20px; border-radius: 28px; gap: 24px; }
  .download h2 { font-size: 34px; }
  .download p { font-size: 16.5px; }
  .dl-list span { padding: 10px 14px; font-size: 15px; border-radius: 14px; }
  footer.site { padding: 40px 0 32px; }
  footer.site .wrap { gap: 14px 18px; }
  footer.site nav { margin-left: 0; gap: 12px 16px; }
}
@media (max-width: 480px) {
  .study-grades { grid-template-columns: 1fr 1fr; gap: 12px 8px; }
  .st-since, .st-dot-mid { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .reviews { overflow-x: auto; mask-image: none; -webkit-mask-image: none; }
  .reviews-track { animation: none; }
  .review-group[aria-hidden='true'] { display: none; }
  .grade, .study-card, .study-a-wrap, .study-a-inner, .study-show, .study-grades, .grade-col, .quiz-progress span i, .quiz-stage, .quiz-options button, .quiz-foot-wrap, .quiz-foot, .st-reel {
    transition: none !important;
    animation: none !important;
  }
}
</style>

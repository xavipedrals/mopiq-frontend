import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  areValidFsrs6Weights,
  FSRS6_DEFAULT_WEIGHTS,
  fsrs6Retrievability,
  mappedEaseFactorFromDifficulty,
  parseFsrs6Config,
  previewFsrs6Intervals,
  scheduleFsrs6,
  validateFsrs6Weights,
} from './fsrs6.js';

// Official open-spaced-repetition/py-fsrs reference oracle vectors (enable_fuzzing = false)
const SINGLE_TRANSITIONS = [
  {
    "name": "new_again",
    "input": {
      "state": "NEW",
      "stability": null,
      "difficulty": null,
      "step": null,
      "lastReviewedAt": null,
      "reviewedAt": "2026-06-01T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 60,
      "stability": 0.212,
      "difficulty": 6.4133,
      "step": 0,
      "easeFactor": 2076
    }
  },
  {
    "name": "new_hard",
    "input": {
      "state": "NEW",
      "stability": null,
      "difficulty": null,
      "step": null,
      "lastReviewedAt": null,
      "reviewedAt": "2026-06-01T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 330,
      "stability": 1.2931,
      "difficulty": 5.1121707056,
      "step": 0,
      "easeFactor": 2466
    }
  },
  {
    "name": "new_good",
    "input": {
      "state": "NEW",
      "stability": null,
      "difficulty": null,
      "step": null,
      "lastReviewedAt": null,
      "reviewedAt": "2026-06-01T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 600,
      "stability": 2.3065,
      "difficulty": 2.1181039705,
      "step": 1,
      "easeFactor": 3365
    }
  },
  {
    "name": "new_easy",
    "input": {
      "state": "NEW",
      "stability": null,
      "difficulty": null,
      "step": null,
      "lastReviewedAt": null,
      "reviewedAt": "2026-06-01T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 691200,
      "stability": 8.2956,
      "difficulty": 1.0,
      "step": null,
      "easeFactor": 3500
    }
  },
  {
    "name": "new_single_step_again",
    "input": {
      "state": "NEW",
      "stability": null,
      "difficulty": null,
      "step": null,
      "lastReviewedAt": null,
      "reviewedAt": "2026-06-01T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 600,
      "stability": 0.212,
      "difficulty": 6.4133,
      "step": 0,
      "easeFactor": 2076
    }
  },
  {
    "name": "new_single_step_hard",
    "input": {
      "state": "NEW",
      "stability": null,
      "difficulty": null,
      "step": null,
      "lastReviewedAt": null,
      "reviewedAt": "2026-06-01T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 900,
      "stability": 1.2931,
      "difficulty": 5.1121707056,
      "step": 0,
      "easeFactor": 2466
    }
  },
  {
    "name": "new_single_step_good",
    "input": {
      "state": "NEW",
      "stability": null,
      "difficulty": null,
      "step": null,
      "lastReviewedAt": null,
      "reviewedAt": "2026-06-01T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 172800,
      "stability": 2.3065,
      "difficulty": 2.1181039705,
      "step": null,
      "easeFactor": 3365
    }
  },
  {
    "name": "new_single_step_easy",
    "input": {
      "state": "NEW",
      "stability": null,
      "difficulty": null,
      "step": null,
      "lastReviewedAt": null,
      "reviewedAt": "2026-06-01T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 691200,
      "stability": 8.2956,
      "difficulty": 1.0,
      "step": null,
      "easeFactor": 3500
    }
  },
  {
    "name": "learning_step0_sameday_again",
    "input": {
      "state": "LEARNING",
      "stability": 0.212,
      "difficulty": 6.4133,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 60,
      "stability": 0.0833567171,
      "difficulty": 8.8063044689,
      "step": 0,
      "easeFactor": 1358
    }
  },
  {
    "name": "learning_step1_sameday_again",
    "input": {
      "state": "LEARNING",
      "stability": 2.3065,
      "difficulty": 2.1181039679,
      "step": 1,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 60,
      "stability": 0.7750839829,
      "difficulty": 7.3945027404,
      "step": 0,
      "easeFactor": 1782
    }
  },
  {
    "name": "learning_step0_sameday_hard",
    "input": {
      "state": "LEARNING",
      "stability": 0.212,
      "difficulty": 6.4133,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 330,
      "stability": 0.212,
      "difficulty": 7.6042097691,
      "step": 0,
      "easeFactor": 1719
    }
  },
  {
    "name": "learning_step1_sameday_hard",
    "input": {
      "state": "LEARNING",
      "stability": 2.3065,
      "difficulty": 2.1181039679,
      "step": 1,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 600,
      "stability": 2.3065,
      "difficulty": 4.7528584868,
      "step": 1,
      "easeFactor": 2574
    }
  },
  {
    "name": "learning_step0_sameday_good",
    "input": {
      "state": "LEARNING",
      "stability": 0.212,
      "difficulty": 6.4133,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 600,
      "stability": 0.2466891878,
      "difficulty": 6.4021150693,
      "step": 1,
      "easeFactor": 2079
    }
  },
  {
    "name": "learning_step1_sameday_good",
    "input": {
      "state": "LEARNING",
      "stability": 2.3065,
      "difficulty": 2.1181039679,
      "step": 1,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 172800,
      "stability": 2.3065,
      "difficulty": 2.1112142332,
      "step": null,
      "easeFactor": 3367
    }
  },
  {
    "name": "learning_step0_sameday_easy",
    "input": {
      "state": "LEARNING",
      "stability": 0.212,
      "difficulty": 6.4133,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 86400,
      "stability": 0.4243799639,
      "difficulty": 5.2000203695,
      "step": null,
      "easeFactor": 2440
    }
  },
  {
    "name": "learning_step1_sameday_easy",
    "input": {
      "state": "LEARNING",
      "stability": 2.3065,
      "difficulty": 2.1181039679,
      "step": 1,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 345600,
      "stability": 3.946054068,
      "difficulty": 1.0,
      "step": null,
      "easeFactor": 3500
    }
  },
  {
    "name": "learning_step1_2days_again",
    "input": {
      "state": "LEARNING",
      "stability": 2.3065,
      "difficulty": 5.0,
      "step": 1,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-03T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 60,
      "stability": 0.5763681183,
      "difficulty": 8.3417623693,
      "step": 0,
      "easeFactor": 1497
    }
  },
  {
    "name": "learning_step1_2days_hard",
    "input": {
      "state": "LEARNING",
      "stability": 2.3065,
      "difficulty": 5.0,
      "step": 1,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-03T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "LEARNING",
      "intervalSecs": 600,
      "stability": 5.8238708515,
      "difficulty": 6.6659953693,
      "step": 1,
      "easeFactor": 2000
    }
  },
  {
    "name": "learning_step1_2days_good",
    "input": {
      "state": "LEARNING",
      "stability": 2.3065,
      "difficulty": 5.0,
      "step": 1,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-03T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 691200,
      "stability": 8.1551379307,
      "difficulty": 4.9902283693,
      "step": null,
      "easeFactor": 2503
    }
  },
  {
    "name": "learning_step1_2days_easy",
    "input": {
      "state": "LEARNING",
      "stability": 2.3065,
      "difficulty": 5.0,
      "step": 1,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-03T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 1123200,
      "stability": 13.2604139804,
      "difficulty": 3.3144613693,
      "step": null,
      "easeFactor": 3006
    }
  },
  {
    "name": "review_s10_d5_t0_again",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T14:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 3.0512489356,
      "difficulty": 8.3417623693,
      "step": 0,
      "easeFactor": 1497
    }
  },
  {
    "name": "review_s10_d5_t0_hard",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T14:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 864000,
      "stability": 10.0,
      "difficulty": 6.6659953693,
      "step": null,
      "easeFactor": 2000
    }
  },
  {
    "name": "review_s10_d5_t0_good",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T14:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 864000,
      "stability": 10.0,
      "difficulty": 4.9902283693,
      "step": null,
      "easeFactor": 2503
    }
  },
  {
    "name": "review_s10_d5_t0_easy",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T14:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 1382400,
      "stability": 15.5343079472,
      "difficulty": 3.3144613693,
      "step": null,
      "easeFactor": 3006
    }
  },
  {
    "name": "review_s10_d5_t1_again",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-02T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 1.2086474071,
      "difficulty": 8.3417623693,
      "step": 0,
      "easeFactor": 1497
    }
  },
  {
    "name": "review_s10_d5_t1_hard",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-02T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 1036800,
      "stability": 11.8325716528,
      "difficulty": 6.6659953693,
      "step": null,
      "easeFactor": 2000
    }
  },
  {
    "name": "review_s10_d5_t1_good",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-02T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 1123200,
      "stability": 13.0471760106,
      "difficulty": 4.9902283693,
      "step": null,
      "easeFactor": 2503
    }
  },
  {
    "name": "review_s10_d5_t1_easy",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-02T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 1382400,
      "stability": 15.7070559502,
      "difficulty": 3.3144613693,
      "step": null,
      "easeFactor": 3006
    }
  },
  {
    "name": "review_s10_d5_t5_again",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-06T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 1.3024312524,
      "difficulty": 8.3417623693,
      "step": 0,
      "easeFactor": 1497
    }
  },
  {
    "name": "review_s10_d5_t5_hard",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-06T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 1555200,
      "stability": 17.7753176988,
      "difficulty": 6.6659953693,
      "step": null,
      "easeFactor": 2000
    }
  },
  {
    "name": "review_s10_d5_t5_good",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-06T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 1987200,
      "stability": 22.9286958743,
      "difficulty": 4.9902283693,
      "step": null,
      "easeFactor": 2503
    }
  },
  {
    "name": "review_s10_d5_t5_easy",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-06T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 2937600,
      "stability": 34.214154503,
      "difficulty": 3.3144613693,
      "step": null,
      "easeFactor": 3006
    }
  },
  {
    "name": "review_s10_d5_t14_again",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-15T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 1.4498925052,
      "difficulty": 8.3417623693,
      "step": 0,
      "easeFactor": 1497
    }
  },
  {
    "name": "review_s10_d5_t14_hard",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-15T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 2332800,
      "stability": 26.6882579212,
      "difficulty": 6.6659953693,
      "step": null,
      "easeFactor": 2000
    }
  },
  {
    "name": "review_s10_d5_t14_good",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-15T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 3283200,
      "stability": 37.7490154991,
      "difficulty": 4.9902283693,
      "step": null,
      "easeFactor": 2503
    }
  },
  {
    "name": "review_s10_d5_t14_easy",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-15T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 5356800,
      "stability": 61.9711311283,
      "difficulty": 3.3144613693,
      "step": null,
      "easeFactor": 3006
    }
  },
  {
    "name": "review_s10_d5_t60_again",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-07-31T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 1.8039541846,
      "difficulty": 8.3417623693,
      "step": 0,
      "easeFactor": 1497
    }
  },
  {
    "name": "review_s10_d5_t60_hard",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-07-31T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 3974400,
      "stability": 46.337410612,
      "difficulty": 6.6659953693,
      "step": null,
      "easeFactor": 2000
    }
  },
  {
    "name": "review_s10_d5_t60_good",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-07-31T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 6048000,
      "stability": 70.4213678283,
      "difficulty": 4.9902283693,
      "step": null,
      "easeFactor": 2503
    }
  },
  {
    "name": "review_s10_d5_t60_easy",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-07-31T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 10627200,
      "stability": 123.1631798057,
      "difficulty": 3.3144613693,
      "step": null,
      "easeFactor": 3006
    }
  },
  {
    "name": "review_s10_d5_t365_again",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2027-06-01T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 2.3840612476,
      "difficulty": 8.3417623693,
      "step": 0,
      "easeFactor": 1497
    }
  },
  {
    "name": "review_s10_d5_t365_hard",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2027-06-01T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 6480000,
      "stability": 74.6198963005,
      "difficulty": 6.6659953693,
      "step": null,
      "easeFactor": 2000
    }
  },
  {
    "name": "review_s10_d5_t365_good",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2027-06-01T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 10108800,
      "stability": 117.4491125716,
      "difficulty": 4.9902283693,
      "step": null,
      "easeFactor": 2503
    }
  },
  {
    "name": "review_s10_d5_t365_easy",
    "input": {
      "state": "REVIEW",
      "stability": 10.0,
      "difficulty": 5.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2027-06-01T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 18230400,
      "stability": 211.2414429353,
      "difficulty": 3.3144613693,
      "step": null,
      "easeFactor": 3006
    }
  },
  {
    "name": "review_easy_min_d_again",
    "input": {
      "state": "REVIEW",
      "stability": 25.0,
      "difficulty": 1.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 2.1819265246,
      "difficulty": 7.0269895693,
      "step": 0,
      "easeFactor": 1892
    }
  },
  {
    "name": "review_easy_min_d_hard",
    "input": {
      "state": "REVIEW",
      "stability": 25.0,
      "difficulty": 1.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 4147200,
      "stability": 48.0942623318,
      "difficulty": 4.0106089693,
      "step": null,
      "easeFactor": 2797
    }
  },
  {
    "name": "review_easy_min_d_good",
    "input": {
      "state": "REVIEW",
      "stability": 25.0,
      "difficulty": 1.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 5443200,
      "stability": 63.4008352708,
      "difficulty": 1.0,
      "step": null,
      "easeFactor": 3500
    }
  },
  {
    "name": "review_easy_min_d_easy",
    "input": {
      "state": "REVIEW",
      "stability": 25.0,
      "difficulty": 1.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 8380800,
      "stability": 96.9209243786,
      "difficulty": 1.0,
      "step": null,
      "easeFactor": 3500
    }
  },
  {
    "name": "review_hard_max_d_again",
    "input": {
      "state": "REVIEW",
      "stability": 3.5,
      "difficulty": 10.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 0.8488797225,
      "difficulty": 9.9852283693,
      "step": 0,
      "easeFactor": 1300
    }
  },
  {
    "name": "review_hard_max_d_hard",
    "input": {
      "state": "REVIEW",
      "stability": 3.5,
      "difficulty": 10.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 432000,
      "stability": 5.2736086139,
      "difficulty": 9.9852283693,
      "step": null,
      "easeFactor": 1300
    }
  },
  {
    "name": "review_hard_max_d_good",
    "input": {
      "state": "REVIEW",
      "stability": 3.5,
      "difficulty": 10.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 518400,
      "stability": 6.449133046,
      "difficulty": 9.9852283693,
      "step": null,
      "easeFactor": 1300
    }
  },
  {
    "name": "review_hard_max_d_easy",
    "input": {
      "state": "REVIEW",
      "stability": 3.5,
      "difficulty": 10.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 777600,
      "stability": 9.0234312818,
      "difficulty": 9.9852283693,
      "step": null,
      "easeFactor": 1300
    }
  },
  {
    "name": "review_tiny_s_again",
    "input": {
      "state": "REVIEW",
      "stability": 0.05,
      "difficulty": 8.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 0.0420755997,
      "difficulty": 9.4921885693,
      "step": 0,
      "easeFactor": 1300
    }
  },
  {
    "name": "review_tiny_s_hard",
    "input": {
      "state": "REVIEW",
      "stability": 0.05,
      "difficulty": 8.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 86400,
      "stability": 0.4995087075,
      "difficulty": 8.9894584693,
      "step": null,
      "easeFactor": 1303
    }
  },
  {
    "name": "review_tiny_s_good",
    "input": {
      "state": "REVIEW",
      "stability": 0.05,
      "difficulty": 8.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 86400,
      "stability": 0.7974371591,
      "difficulty": 8.4867283693,
      "step": null,
      "easeFactor": 1454
    }
  },
  {
    "name": "review_tiny_s_easy",
    "input": {
      "state": "REVIEW",
      "stability": 0.05,
      "difficulty": 8.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 86400,
      "stability": 1.4498750553,
      "difficulty": 7.9839982693,
      "step": null,
      "easeFactor": 1605
    }
  },
  {
    "name": "review_huge_s_cap_again",
    "input": {
      "state": "REVIEW",
      "stability": 3000.0,
      "difficulty": 2.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 10.2543021202,
      "difficulty": 7.3556827693,
      "step": 0,
      "easeFactor": 1793
    }
  },
  {
    "name": "review_huge_s_cap_hard",
    "input": {
      "state": "REVIEW",
      "stability": 3000.0,
      "difficulty": 2.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 260150400,
      "stability": 3011.1390914382,
      "difficulty": 4.6744555693,
      "step": null,
      "easeFactor": 2598
    }
  },
  {
    "name": "review_huge_s_cap_good",
    "input": {
      "state": "REVIEW",
      "stability": 3000.0,
      "difficulty": 2.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 260841600,
      "stability": 3018.5219345497,
      "difficulty": 1.9932283693,
      "step": null,
      "easeFactor": 3402
    }
  },
  {
    "name": "review_huge_s_cap_easy",
    "input": {
      "state": "REVIEW",
      "stability": 3000.0,
      "difficulty": 2.0,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 262224000,
      "stability": 3034.6897312182,
      "difficulty": 1.0,
      "step": null,
      "easeFactor": 3500
    }
  },
  {
    "name": "relearning_1step_sameday_again",
    "input": {
      "state": "RELEARNING",
      "stability": 1.8,
      "difficulty": 7.2,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 600,
      "stability": 0.614827402,
      "difficulty": 9.0648874093,
      "step": 0,
      "easeFactor": 1300
    }
  },
  {
    "name": "relearning_2step_nextday_again",
    "input": {
      "state": "RELEARNING",
      "stability": 1.8,
      "difficulty": 7.2,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-03T12:00:00Z",
      "answer": "AGAIN",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        5,
        20
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 300,
      "stability": 0.4876418067,
      "difficulty": 9.0648874093,
      "step": 0,
      "easeFactor": 1300
    }
  },
  {
    "name": "relearning_1step_sameday_hard",
    "input": {
      "state": "RELEARNING",
      "stability": 1.8,
      "difficulty": 7.2,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 900,
      "stability": 1.8,
      "difficulty": 8.1264578893,
      "step": 0,
      "easeFactor": 1562
    }
  },
  {
    "name": "relearning_2step_nextday_hard",
    "input": {
      "state": "RELEARNING",
      "stability": 1.8,
      "difficulty": 7.2,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-03T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        5,
        20
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 750,
      "stability": 3.9646731141,
      "difficulty": 8.1264578893,
      "step": 0,
      "easeFactor": 1562
    }
  },
  {
    "name": "relearning_1step_sameday_good",
    "input": {
      "state": "RELEARNING",
      "stability": 1.8,
      "difficulty": 7.2,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 172800,
      "stability": 1.8195446953,
      "difficulty": 7.1880283693,
      "step": null,
      "easeFactor": 1844
    }
  },
  {
    "name": "relearning_2step_nextday_good",
    "input": {
      "state": "RELEARNING",
      "stability": 1.8,
      "difficulty": 7.2,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-03T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        5,
        20
      ]
    },
    "expected": {
      "state": "RELEARNING",
      "intervalSecs": 1200,
      "stability": 5.399389947,
      "difficulty": 7.1880283693,
      "step": 1,
      "easeFactor": 1844
    }
  },
  {
    "name": "relearning_1step_sameday_easy",
    "input": {
      "state": "RELEARNING",
      "stability": 1.8,
      "difficulty": 7.2,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-01T12:10:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 259200,
      "stability": 3.1301668266,
      "difficulty": 6.2495988493,
      "step": null,
      "easeFactor": 2125
    }
  },
  {
    "name": "relearning_2step_nextday_easy",
    "input": {
      "state": "RELEARNING",
      "stability": 1.8,
      "difficulty": 7.2,
      "step": 0,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-03T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        5,
        20
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 777600,
      "stability": 8.5412974317,
      "difficulty": 6.2495988493,
      "step": null,
      "easeFactor": 2125
    }
  },
  {
    "name": "review_ret_80_hard",
    "input": {
      "state": "REVIEW",
      "stability": 15.0,
      "difficulty": 5.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.8,
      "maxIntervalDays": 180,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 7862400,
      "stability": 27.5749149553,
      "difficulty": 6.9979186693,
      "step": null,
      "easeFactor": 1901
    }
  },
  {
    "name": "review_ret_80_good",
    "input": {
      "state": "REVIEW",
      "stability": 15.0,
      "difficulty": 5.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.8,
      "maxIntervalDays": 180,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 10281600,
      "stability": 35.9094029852,
      "difficulty": 5.4897283693,
      "step": null,
      "easeFactor": 2353
    }
  },
  {
    "name": "review_ret_80_easy",
    "input": {
      "state": "REVIEW",
      "stability": 15.0,
      "difficulty": 5.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.8,
      "maxIntervalDays": 180,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 15552000,
      "stability": 54.161220851,
      "difficulty": 3.9815380693,
      "step": null,
      "easeFactor": 2806
    }
  },
  {
    "name": "review_ret_85_hard",
    "input": {
      "state": "REVIEW",
      "stability": 15.0,
      "difficulty": 5.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.85,
      "maxIntervalDays": 180,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 4579200,
      "stability": 27.5749149553,
      "difficulty": 6.9979186693,
      "step": null,
      "easeFactor": 1901
    }
  },
  {
    "name": "review_ret_85_good",
    "input": {
      "state": "REVIEW",
      "stability": 15.0,
      "difficulty": 5.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.85,
      "maxIntervalDays": 180,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 5875200,
      "stability": 35.9094029852,
      "difficulty": 5.4897283693,
      "step": null,
      "easeFactor": 2353
    }
  },
  {
    "name": "review_ret_85_easy",
    "input": {
      "state": "REVIEW",
      "stability": 15.0,
      "difficulty": 5.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.85,
      "maxIntervalDays": 180,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 8899200,
      "stability": 54.161220851,
      "difficulty": 3.9815380693,
      "step": null,
      "easeFactor": 2806
    }
  },
  {
    "name": "review_ret_95_hard",
    "input": {
      "state": "REVIEW",
      "stability": 15.0,
      "difficulty": 5.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "HARD",
      "desiredRetention": 0.95,
      "maxIntervalDays": 180,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 950400,
      "stability": 27.5749149553,
      "difficulty": 6.9979186693,
      "step": null,
      "easeFactor": 1901
    }
  },
  {
    "name": "review_ret_95_good",
    "input": {
      "state": "REVIEW",
      "stability": 15.0,
      "difficulty": 5.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "GOOD",
      "desiredRetention": 0.95,
      "maxIntervalDays": 180,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 1209600,
      "stability": 35.9094029852,
      "difficulty": 5.4897283693,
      "step": null,
      "easeFactor": 2353
    }
  },
  {
    "name": "review_ret_95_easy",
    "input": {
      "state": "REVIEW",
      "stability": 15.0,
      "difficulty": 5.5,
      "step": null,
      "lastReviewedAt": "2026-06-01T12:00:00Z",
      "reviewedAt": "2026-06-11T12:00:00Z",
      "answer": "EASY",
      "desiredRetention": 0.95,
      "maxIntervalDays": 180,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "expected": {
      "state": "REVIEW",
      "intervalSecs": 1900800,
      "stability": 54.161220851,
      "difficulty": 3.9815380693,
      "step": null,
      "easeFactor": 2806
    }
  }
];

const TRAJECTORIES = [
  {
    "name": "all_good_15_reviews",
    "config": {
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "steps": [
      {
        "index": 0,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:00:00Z",
        "expected": {
          "state": "LEARNING",
          "intervalSecs": 600,
          "stability": 2.3065,
          "difficulty": 2.1181039705,
          "step": 1,
          "easeFactor": 3365
        }
      },
      {
        "index": 1,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 172800,
          "stability": 2.3065,
          "difficulty": 2.1112142358,
          "step": null,
          "easeFactor": 3367
        }
      },
      {
        "index": 2,
        "answer": "GOOD",
        "reviewedAt": "2026-01-03T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 950400,
          "stability": 10.9710482631,
          "difficulty": 2.1043313908,
          "step": null,
          "easeFactor": 3369
        }
      },
      {
        "index": 3,
        "answer": "GOOD",
        "reviewedAt": "2026-01-14T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 3974400,
          "stability": 46.3168584401,
          "difficulty": 2.0974554288,
          "step": null,
          "easeFactor": 3371
        }
      },
      {
        "index": 4,
        "answer": "GOOD",
        "reviewedAt": "2026-03-01T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 14083200,
          "stability": 162.9998157747,
          "difficulty": 2.0905863426,
          "step": null,
          "easeFactor": 3373
        }
      },
      {
        "index": 5,
        "answer": "GOOD",
        "reviewedAt": "2026-08-11T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 43027200,
          "stability": 497.8765551246,
          "difficulty": 2.0837241256,
          "step": null,
          "easeFactor": 3375
        }
      },
      {
        "index": 6,
        "answer": "GOOD",
        "reviewedAt": "2027-12-22T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 116467200,
          "stability": 1347.9186230244,
          "difficulty": 2.0768687707,
          "step": null,
          "easeFactor": 3377
        }
      },
      {
        "index": 7,
        "answer": "GOOD",
        "reviewedAt": "2031-08-31T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 285033600,
          "stability": 3298.6456099036,
          "difficulty": 2.0700202713,
          "step": null,
          "easeFactor": 3379
        }
      },
      {
        "index": 8,
        "answer": "GOOD",
        "reviewedAt": "2040-09-11T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 7414.5333878171,
          "difficulty": 2.0631786203,
          "step": null,
          "easeFactor": 3381
        }
      },
      {
        "index": 9,
        "answer": "GOOD",
        "reviewedAt": "2050-09-09T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 12102.3713780807,
          "difficulty": 2.056343811,
          "step": null,
          "easeFactor": 3383
        }
      },
      {
        "index": 10,
        "answer": "GOOD",
        "reviewedAt": "2060-09-06T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 16755.5093425571,
          "difficulty": 2.0495158365,
          "step": null,
          "easeFactor": 3385
        }
      },
      {
        "index": 11,
        "answer": "GOOD",
        "reviewedAt": "2070-09-04T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 21324.0518690862,
          "difficulty": 2.0426946899,
          "step": null,
          "easeFactor": 3387
        }
      },
      {
        "index": 12,
        "answer": "GOOD",
        "reviewedAt": "2080-09-01T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 25806.6666810977,
          "difficulty": 2.0358803645,
          "step": null,
          "easeFactor": 3389
        }
      },
      {
        "index": 13,
        "answer": "GOOD",
        "reviewedAt": "2090-08-30T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 30210.7757795384,
          "difficulty": 2.0290728535,
          "step": null,
          "easeFactor": 3391
        }
      },
      {
        "index": 14,
        "answer": "GOOD",
        "reviewedAt": "2100-08-28T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 34544.7189973077,
          "difficulty": 2.0222721499,
          "step": null,
          "easeFactor": 3393
        }
      }
    ]
  },
  {
    "name": "all_easy_12_reviews_cap",
    "config": {
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "steps": [
      {
        "index": 0,
        "answer": "EASY",
        "reviewedAt": "2026-01-01T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 691200,
          "stability": 8.2956,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 1,
        "answer": "EASY",
        "reviewedAt": "2026-01-09T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 5702400,
          "stability": 65.6242261619,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 2,
        "answer": "EASY",
        "reviewedAt": "2026-03-16T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 34300800,
          "stability": 396.7750233498,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 3,
        "answer": "EASY",
        "reviewedAt": "2027-04-17T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 162000000,
          "stability": 1874.9169554075,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 4,
        "answer": "EASY",
        "reviewedAt": "2032-06-04T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 7265.4328947913,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 5,
        "answer": "EASY",
        "reviewedAt": "2042-06-02T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 17086.9889560522,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 6,
        "answer": "EASY",
        "reviewedAt": "2052-05-30T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 26632.9516549261,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 7,
        "answer": "EASY",
        "reviewedAt": "2062-05-28T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 35804.682501922,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 8,
        "answer": "EASY",
        "reviewedAt": "2072-05-25T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 44677.7341469342,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 9,
        "answer": "EASY",
        "reviewedAt": "2082-05-23T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 53311.368975261,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 10,
        "answer": "EASY",
        "reviewedAt": "2092-05-20T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 61747.6295359644,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 11,
        "answer": "EASY",
        "reviewedAt": "2102-05-19T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 70017.0342802256,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      }
    ]
  },
  {
    "name": "struggling_with_lapses_and_recovery",
    "config": {
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "steps": [
      {
        "index": 0,
        "answer": "AGAIN",
        "reviewedAt": "2026-01-01T10:00:00Z",
        "expected": {
          "state": "LEARNING",
          "intervalSecs": 60,
          "stability": 0.212,
          "difficulty": 6.4133,
          "step": 0,
          "easeFactor": 2076
        }
      },
      {
        "index": 1,
        "answer": "HARD",
        "reviewedAt": "2026-01-01T10:01:00Z",
        "expected": {
          "state": "LEARNING",
          "intervalSecs": 330,
          "stability": 0.212,
          "difficulty": 7.6042097691,
          "step": 0,
          "easeFactor": 1719
        }
      },
      {
        "index": 2,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:06:30Z",
        "expected": {
          "state": "LEARNING",
          "intervalSecs": 600,
          "stability": 0.2466891878,
          "difficulty": 7.5918339286,
          "step": 1,
          "easeFactor": 1722
        }
      },
      {
        "index": 3,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:16:30Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 86400,
          "stability": 0.2842063593,
          "difficulty": 7.579470464,
          "step": null,
          "easeFactor": 1726
        }
      },
      {
        "index": 4,
        "answer": "GOOD",
        "reviewedAt": "2026-01-02T10:16:30Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 172800,
          "stability": 1.6704136967,
          "difficulty": 7.5671193628,
          "step": null,
          "easeFactor": 1730
        }
      },
      {
        "index": 5,
        "answer": "AGAIN",
        "reviewedAt": "2026-01-04T10:16:30Z",
        "expected": {
          "state": "RELEARNING",
          "intervalSecs": 600,
          "stability": 0.4649253306,
          "difficulty": 9.1855570474,
          "step": 0,
          "easeFactor": 1300
        }
      },
      {
        "index": 6,
        "answer": "AGAIN",
        "reviewedAt": "2026-01-04T10:26:30Z",
        "expected": {
          "state": "RELEARNING",
          "intervalSecs": 600,
          "stability": 0.1735989261,
          "difficulty": 9.717526509,
          "step": 0,
          "easeFactor": 1300
        }
      },
      {
        "index": 7,
        "answer": "HARD",
        "reviewedAt": "2026-01-04T10:36:30Z",
        "expected": {
          "state": "RELEARNING",
          "intervalSecs": 900,
          "stability": 0.1735989261,
          "difficulty": 9.7977093027,
          "step": 0,
          "easeFactor": 1300
        }
      },
      {
        "index": 8,
        "answer": "GOOD",
        "reviewedAt": "2026-01-04T10:51:30Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 86400,
          "stability": 0.2046783905,
          "difficulty": 9.7831399627,
          "step": null,
          "easeFactor": 1300
        }
      },
      {
        "index": 9,
        "answer": "HARD",
        "reviewedAt": "2026-01-05T10:51:30Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 86400,
          "stability": 0.4683436929,
          "difficulty": 9.8412665709,
          "step": null,
          "easeFactor": 1300
        }
      },
      {
        "index": 10,
        "answer": "GOOD",
        "reviewedAt": "2026-01-06T10:51:30Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 86400,
          "stability": 1.0115248797,
          "difficulty": 9.8266536736,
          "step": null,
          "easeFactor": 1300
        }
      },
      {
        "index": 11,
        "answer": "GOOD",
        "reviewedAt": "2026-01-07T10:51:30Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 172800,
          "stability": 1.6445353532,
          "difficulty": 9.8120553892,
          "step": null,
          "easeFactor": 1300
        }
      },
      {
        "index": 12,
        "answer": "EASY",
        "reviewedAt": "2026-01-09T10:51:30Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 345600,
          "stability": 3.7247590829,
          "difficulty": 9.7344814278,
          "step": null,
          "easeFactor": 1300
        }
      },
      {
        "index": 13,
        "answer": "AGAIN",
        "reviewedAt": "2026-01-13T10:51:30Z",
        "expected": {
          "state": "RELEARNING",
          "intervalSecs": 600,
          "stability": 0.7732479768,
          "difficulty": 9.8979542201,
          "step": 0,
          "easeFactor": 1300
        }
      },
      {
        "index": 14,
        "answer": "EASY",
        "reviewedAt": "2026-01-13T11:01:30Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 86400,
          "stability": 1.4215407903,
          "difficulty": 9.8490836451,
          "step": null,
          "easeFactor": 1300
        }
      },
      {
        "index": 15,
        "answer": "GOOD",
        "reviewedAt": "2026-01-14T11:01:30Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 172800,
          "stability": 2.0616409333,
          "difficulty": 9.8344629308,
          "step": null,
          "easeFactor": 1300
        }
      }
    ]
  },
  {
    "name": "overdue_recall_vs_lapse",
    "config": {
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "steps": [
      {
        "index": 0,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:00:00Z",
        "expected": {
          "state": "LEARNING",
          "intervalSecs": 600,
          "stability": 2.3065,
          "difficulty": 2.1181039705,
          "step": 1,
          "easeFactor": 3365
        }
      },
      {
        "index": 1,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 172800,
          "stability": 2.3065,
          "difficulty": 2.1112142358,
          "step": null,
          "easeFactor": 3367
        }
      },
      {
        "index": 2,
        "answer": "GOOD",
        "reviewedAt": "2026-01-31T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 3196800,
          "stability": 37.4478766159,
          "difficulty": 2.1043313908,
          "step": null,
          "easeFactor": 3369
        }
      },
      {
        "index": 3,
        "answer": "GOOD",
        "reviewedAt": "2026-05-01T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 18057600,
          "stability": 209.4291661595,
          "difficulty": 2.0974554288,
          "step": null,
          "easeFactor": 3371
        }
      },
      {
        "index": 4,
        "answer": "AGAIN",
        "reviewedAt": "2026-10-28T10:10:00Z",
        "expected": {
          "state": "RELEARNING",
          "intervalSecs": 600,
          "stability": 5.0650064587,
          "difficulty": 7.387715706,
          "step": 0,
          "easeFactor": 1784
        }
      },
      {
        "index": 5,
        "answer": "GOOD",
        "reviewedAt": "2026-10-28T10:20:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 432000,
          "stability": 5.0650064587,
          "difficulty": 7.3755563596,
          "step": null,
          "easeFactor": 1787
        }
      },
      {
        "index": 6,
        "answer": "GOOD",
        "reviewedAt": "2026-11-17T10:20:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 1900800,
          "stability": 22.2097988432,
          "difficulty": 7.3634091726,
          "step": null,
          "easeFactor": 1791
        }
      }
    ]
  },
  {
    "name": "same_day_early_reviews",
    "config": {
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "steps": [
      {
        "index": 0,
        "answer": "EASY",
        "reviewedAt": "2026-01-01T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 691200,
          "stability": 8.2956,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 1,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T11:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 691200,
          "stability": 8.2956,
          "difficulty": 1.0,
          "step": null,
          "easeFactor": 3500
        }
      },
      {
        "index": 2,
        "answer": "HARD",
        "reviewedAt": "2026-01-01T13:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 691200,
          "stability": 8.2956,
          "difficulty": 4.0106089693,
          "step": null,
          "easeFactor": 2797
        }
      },
      {
        "index": 3,
        "answer": "EASY",
        "reviewedAt": "2026-01-01T17:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 1123200,
          "stability": 13.0460646912,
          "difficulty": 1.9944619618,
          "step": null,
          "easeFactor": 3402
        }
      },
      {
        "index": 4,
        "answer": "AGAIN",
        "reviewedAt": "2026-01-01T18:00:00Z",
        "expected": {
          "state": "RELEARNING",
          "intervalSecs": 600,
          "stability": 3.9116376329,
          "difficulty": 7.3538624538,
          "step": 0,
          "easeFactor": 1794
        }
      },
      {
        "index": 5,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T18:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 345600,
          "stability": 3.9116376329,
          "difficulty": 7.3417369606,
          "step": null,
          "easeFactor": 1797
        }
      },
      {
        "index": 6,
        "answer": "GOOD",
        "reviewedAt": "2026-01-06T18:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 950400,
          "stability": 11.1952523847,
          "difficulty": 7.329623593,
          "step": null,
          "easeFactor": 1801
        }
      }
    ]
  },
  {
    "name": "high_retention_95",
    "config": {
      "desiredRetention": 0.95,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "steps": [
      {
        "index": 0,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:00:00Z",
        "expected": {
          "state": "LEARNING",
          "intervalSecs": 600,
          "stability": 2.3065,
          "difficulty": 2.1181039705,
          "step": 1,
          "easeFactor": 3365
        }
      },
      {
        "index": 1,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 86400,
          "stability": 2.3065,
          "difficulty": 2.1112142358,
          "step": null,
          "easeFactor": 3367
        }
      },
      {
        "index": 2,
        "answer": "GOOD",
        "reviewedAt": "2026-01-02T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 259200,
          "stability": 7.3191860978,
          "difficulty": 2.1043313908,
          "step": null,
          "easeFactor": 3369
        }
      },
      {
        "index": 3,
        "answer": "GOOD",
        "reviewedAt": "2026-01-05T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 691200,
          "stability": 19.8469848453,
          "difficulty": 2.0974554288,
          "step": null,
          "easeFactor": 3371
        }
      },
      {
        "index": 4,
        "answer": "GOOD",
        "reviewedAt": "2026-01-13T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 1641600,
          "stability": 48.2347964168,
          "difficulty": 2.0905863426,
          "step": null,
          "easeFactor": 3373
        }
      },
      {
        "index": 5,
        "answer": "GOOD",
        "reviewedAt": "2026-02-01T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 3715200,
          "stability": 106.6344560328,
          "difficulty": 2.0837241256,
          "step": null,
          "easeFactor": 3375
        }
      },
      {
        "index": 6,
        "answer": "GOOD",
        "reviewedAt": "2026-03-16T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 7689600,
          "stability": 222.1128646353,
          "difficulty": 2.0768687707,
          "step": null,
          "easeFactor": 3377
        }
      },
      {
        "index": 7,
        "answer": "GOOD",
        "reviewedAt": "2026-06-13T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 15120000,
          "stability": 433.9925626227,
          "difficulty": 2.0700202713,
          "step": null,
          "easeFactor": 3379
        }
      },
      {
        "index": 8,
        "answer": "GOOD",
        "reviewedAt": "2026-12-05T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 28080000,
          "stability": 806.5411168229,
          "difficulty": 2.0631786203,
          "step": null,
          "easeFactor": 3381
        }
      },
      {
        "index": 9,
        "answer": "GOOD",
        "reviewedAt": "2027-10-26T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 49766400,
          "stability": 1431.0916050005,
          "difficulty": 2.056343811,
          "step": null,
          "easeFactor": 3383
        }
      }
    ]
  },
  {
    "name": "low_retention_80",
    "config": {
      "desiredRetention": 0.8,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [
        1,
        10
      ],
      "relearningStepsMinutes": [
        10
      ]
    },
    "steps": [
      {
        "index": 0,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:00:00Z",
        "expected": {
          "state": "LEARNING",
          "intervalSecs": 600,
          "stability": 2.3065,
          "difficulty": 2.1181039705,
          "step": 1,
          "easeFactor": 3365
        }
      },
      {
        "index": 1,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 691200,
          "stability": 2.3065,
          "difficulty": 2.1112142358,
          "step": null,
          "easeFactor": 3367
        }
      },
      {
        "index": 2,
        "answer": "GOOD",
        "reviewedAt": "2026-01-09T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 6566400,
          "stability": 22.7840524759,
          "difficulty": 2.1043313908,
          "step": null,
          "easeFactor": 3369
        }
      },
      {
        "index": 3,
        "answer": "GOOD",
        "reviewedAt": "2026-03-26T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 45360000,
          "stability": 158.3022479502,
          "difficulty": 2.0974554288,
          "step": null,
          "easeFactor": 3371
        }
      },
      {
        "index": 4,
        "answer": "GOOD",
        "reviewedAt": "2027-09-02T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 240278400,
          "stability": 838.533186758,
          "difficulty": 2.0905863426,
          "step": null,
          "easeFactor": 3373
        }
      },
      {
        "index": 5,
        "answer": "GOOD",
        "reviewedAt": "2035-04-14T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 3570.0566624695,
          "difficulty": 2.0837241256,
          "step": null,
          "easeFactor": 3375
        }
      },
      {
        "index": 6,
        "answer": "GOOD",
        "reviewedAt": "2045-04-11T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 8029.0626777669,
          "difficulty": 2.0768687707,
          "step": null,
          "easeFactor": 3377
        }
      },
      {
        "index": 7,
        "answer": "GOOD",
        "reviewedAt": "2055-04-09T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 12712.5459866325,
          "difficulty": 2.0700202713,
          "step": null,
          "easeFactor": 3379
        }
      },
      {
        "index": 8,
        "answer": "GOOD",
        "reviewedAt": "2065-04-06T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 17348.0556780614,
          "difficulty": 2.0631786203,
          "step": null,
          "easeFactor": 3381
        }
      },
      {
        "index": 9,
        "answer": "GOOD",
        "reviewedAt": "2075-04-04T10:10:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 315360000,
          "stability": 21897.8801513344,
          "difficulty": 2.056343811,
          "step": null,
          "easeFactor": 3383
        }
      }
    ]
  },
  {
    "name": "no_learning_or_relearning_steps",
    "config": {
      "desiredRetention": 0.9,
      "maxIntervalDays": 3650,
      "learningStepsMinutes": [],
      "relearningStepsMinutes": []
    },
    "steps": [
      {
        "index": 0,
        "answer": "GOOD",
        "reviewedAt": "2026-01-01T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 172800,
          "stability": 2.3065,
          "difficulty": 2.1181039705,
          "step": null,
          "easeFactor": 3365
        }
      },
      {
        "index": 1,
        "answer": "HARD",
        "reviewedAt": "2026-01-03T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 691200,
          "stability": 7.5133203668,
          "difficulty": 4.7528584885,
          "step": null,
          "easeFactor": 2574
        }
      },
      {
        "index": 2,
        "answer": "AGAIN",
        "reviewedAt": "2026-01-11T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 86400,
          "stability": 1.2104688804,
          "difficulty": 8.260528635,
          "step": null,
          "easeFactor": 1522
        }
      },
      {
        "index": 3,
        "answer": "GOOD",
        "reviewedAt": "2026-01-12T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 259200,
          "stability": 2.7157521385,
          "difficulty": 8.2474964757,
          "step": null,
          "easeFactor": 1526
        }
      },
      {
        "index": 4,
        "answer": "EASY",
        "reviewedAt": "2026-01-15T10:00:00Z",
        "expected": {
          "state": "REVIEW",
          "intervalSecs": 864000,
          "stability": 9.5672461247,
          "difficulty": 7.6471198338,
          "step": null,
          "easeFactor": 1706
        }
      }
    ]
  }
];

function makeConfig(cfg, extra = {}) {
  const fsrsConfig = {
    version: 6,
    weights: [...FSRS6_DEFAULT_WEIGHTS],
    desiredRetention: cfg.desiredRetention,
    maxIntervalDays: cfg.maxIntervalDays,
    learningStepsInSecs: cfg.learningStepsMinutes.map((m) => Math.round(m * 60)),
    relearningStepsInSecs: cfg.relearningStepsMinutes.map((m) => Math.round(m * 60)),
    leechFails: extra.leechFails ?? 8,
    leechAction: extra.leechAction ?? 1,
  };
  return { isFsrs6: true, fsrsConfig };
}

describe('FSRS-6 differential parity against official py-fsrs oracle', () => {
  it('matches all 77 official single-transition vectors exactly', () => {
    assert.equal(SINGLE_TRANSITIONS.length, 77);
    for (const v of SINGLE_TRANSITIONS) {
      const cfg = makeConfig(v.input);
      const card = {
        state: v.input.state,
        intervalSecs: 0,
        easeFactor: 2500,
        lapseCount: 0,
        reviewCount: v.input.state === 'NEW' ? 0 : 1,
        fsrsStability: v.input.stability,
        fsrsDifficulty: v.input.difficulty,
        fsrsStep: v.input.step,
        lastReviewedAt: v.input.lastReviewedAt,
      };
      const out = scheduleFsrs6(card, v.input.answer, cfg, new Date(v.input.reviewedAt));
      assert.equal(out.state, v.expected.state, `${v.name}: state`);
      assert.equal(out.intervalSecs, v.expected.intervalSecs, `${v.name}: intervalSecs`);
      assert.equal(out.fsrsStep, v.expected.step, `${v.name}: fsrsStep`);
      assert.equal(out.easeFactor, v.expected.easeFactor, `${v.name}: easeFactor`);
      assert.ok(
        Math.abs(out.fsrsStability - v.expected.stability) < 1e-5,
        `${v.name}: stability got ${out.fsrsStability} expected ${v.expected.stability}`,
      );
      assert.ok(
        Math.abs(out.fsrsDifficulty - v.expected.difficulty) < 1e-5,
        `${v.name}: difficulty got ${out.fsrsDifficulty} expected ${v.expected.difficulty}`,
      );
    }
  });

  it('matches all 8 multi-year trajectories (82 cumulative steps) with zero drift', () => {
    assert.equal(TRAJECTORIES.length, 8);
    let totalSteps = 0;
    for (const traj of TRAJECTORIES) {
      const cfg = makeConfig(traj.config);
      let card = {
        state: 'NEW',
        intervalSecs: 0,
        easeFactor: 2500,
        lapseCount: 0,
        reviewCount: 0,
        fsrsStability: null,
        fsrsDifficulty: null,
        fsrsStep: null,
        lastReviewedAt: null,
      };
      for (let i = 0; i < traj.steps.length; i += 1) {
        totalSteps += 1;
        const step = traj.steps[i];
        const out = scheduleFsrs6(card, step.answer, cfg, new Date(step.reviewedAt));
        const tag = `${traj.name}[${i}]`;
        assert.equal(out.state, step.expected.state, `${tag}: state`);
        assert.equal(out.intervalSecs, step.expected.intervalSecs, `${tag}: intervalSecs`);
        assert.equal(out.fsrsStep, step.expected.step, `${tag}: step`);
        assert.equal(out.easeFactor, step.expected.easeFactor, `${tag}: easeFactor`);
        assert.ok(
          Math.abs(out.fsrsStability - step.expected.stability) < 1e-4,
          `${tag}: stability got ${out.fsrsStability} expected ${step.expected.stability}`,
        );
        assert.ok(
          Math.abs(out.fsrsDifficulty - step.expected.difficulty) < 1e-4,
          `${tag}: difficulty got ${out.fsrsDifficulty} expected ${step.expected.difficulty}`,
        );
        card = out;
      }
    }
    assert.equal(totalSteps, 82);
  });
});

describe('FSRS-6 mathematical invariants & fuzz testing', () => {
  it('holds bounds, finiteness, and AGAIN <= HARD <= GOOD <= EASY monotonicity across 200x12 randomized trajectories', () => {
    let seed = 0x517cc1b727220a95n;
    const nextRand = () => {
      seed = (seed * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn;
      return Number(seed >> 33n);
    };
    const cfg = { isFsrs6: true, fsrsConfig: parseFsrs6Config({}, {}) };
    const answers = ['AGAIN', 'HARD', 'GOOD', 'EASY'];

    for (let trial = 0; trial < 200; trial += 1) {
      let card = {
        state: 'NEW',
        intervalSecs: 0,
        easeFactor: 2500,
        lapseCount: 0,
        reviewCount: 0,
        fsrsStability: null,
        fsrsDifficulty: null,
        fsrsStep: null,
        lastReviewedAt: null,
      };
      let nowMs = Date.parse('2026-06-01T12:00:00Z');
      for (let step = 0; step < 12; step += 1) {
        const now = new Date(nowMs);
        const previews = previewFsrs6Intervals(card, cfg, now);
        assert.ok(previews.AGAIN >= 1 && previews.HARD >= 1 && previews.GOOD >= 1 && previews.EASY >= 1);
        if (card.state === 'REVIEW') {
          assert.ok(previews.AGAIN <= previews.HARD, `trial ${trial} step ${step}: AGAIN <= HARD`);
          assert.ok(previews.HARD <= previews.GOOD, `trial ${trial} step ${step}: HARD <= GOOD`);
          assert.ok(previews.GOOD <= previews.EASY, `trial ${trial} step ${step}: GOOD <= EASY`);
        }
        const ans = answers[nextRand() % 4];
        const out = scheduleFsrs6(card, ans, cfg, now);
        assert.equal(out.intervalSecs, previews[ans]);
        assert.ok(Number.isFinite(out.fsrsStability) && out.fsrsStability >= 0.001 && out.fsrsStability <= 1e9);
        assert.ok(Number.isFinite(out.fsrsDifficulty) && out.fsrsDifficulty >= 1.0 && out.fsrsDifficulty <= 10.0);
        assert.ok(out.easeFactor >= 1300 && out.easeFactor <= 3500);
        assert.ok(out.intervalSecs >= 1 && out.intervalSecs <= cfg.fsrsConfig.maxIntervalDays * 86400);
        card = out;
        nowMs += (out.intervalSecs + (nextRand() % 15) * 86400) * 1000;
      }
    }
  });

  it('handles SM-2 cold-start conversion, ease-hell recovery, leech suspension, and weight validation', () => {
    const cfg = { isFsrs6: true, fsrsConfig: parseFsrs6Config({}, { leechFails: 3, leechAction: 0 }) };
    const now = new Date('2026-06-20T12:00:00Z');
    const easeHellCard = {
      state: 'REVIEW',
      intervalSecs: 10 * 86400,
      easeFactor: 1300,
      lapseCount: 2,
      reviewCount: 15,
      fsrsStability: null,
      fsrsDifficulty: null,
      fsrsStep: null,
      lastReviewedAt: null,
    };
    const goodRes = scheduleFsrs6(easeHellCard, 'GOOD', cfg, now);
    assert.equal(goodRes.state, 'REVIEW');
    assert.ok(goodRes.fsrsStability > 10.0);
    assert.ok(goodRes.fsrsDifficulty > 8.0);
    assert.equal(goodRes.suspended, false);

    const leechRes = scheduleFsrs6(easeHellCard, 'AGAIN', cfg, now);
    assert.equal(leechRes.state, 'RELEARNING');
    assert.equal(leechRes.lapseCount, 3);
    assert.equal(leechRes.suspended, true);

    assert.equal(mappedEaseFactorFromDifficulty(1.0), 3500);
    assert.equal(mappedEaseFactorFromDifficulty(5.0), 2500);
    assert.equal(mappedEaseFactorFromDifficulty(10.0), 1300);

    // Invalid weights fall back cleanly to defaults.
    assert.deepEqual(validateFsrs6Weights([1, 2, 3]), [...FSRS6_DEFAULT_WEIGHTS]);
    assert.deepEqual(validateFsrs6Weights([...FSRS6_DEFAULT_WEIGHTS.slice(0, 20), Number.NaN]), [...FSRS6_DEFAULT_WEIGHTS]);

    // Retrievability is 1.0 at t=0 and ~0.9 at t=S.
    assert.equal(fsrs6Retrievability(0, 10), 1.0);
    assert.ok(Math.abs(fsrs6Retrievability(10, 10) - 0.9) < 1e-9);
  });
});

describe('Official open-spaced-repetition/py-fsrs test_basic.py port', () => {
  const TEST_RATINGS_1 = [
    'GOOD', 'GOOD', 'GOOD', 'GOOD', 'GOOD', 'GOOD',
    'AGAIN', 'AGAIN',
    'GOOD', 'GOOD', 'GOOD', 'GOOD', 'GOOD',
  ];

  const newCard = () => ({
    state: 'NEW',
    intervalSecs: 0,
    easeFactor: 2500,
    lapseCount: 0,
    reviewCount: 0,
    fsrsStability: null,
    fsrsDifficulty: null,
    fsrsStep: null,
    lastReviewedAt: null,
  });

  const cfgOf = (fsrsConfig = {}) => ({
    isFsrs6: true,
    fsrsConfig: parseFsrs6Config({ fsrsConfig }, {}),
  });

  it('test_review_card: matches exact 13-review day interval history', () => {
    const cfg = cfgOf();
    let card = newCard();
    let nowMs = Date.parse('2022-11-29T12:30:00Z');
    const ivlDays = [];
    for (const r of TEST_RATINGS_1) {
      card = scheduleFsrs6(card, r, cfg, new Date(nowMs));
      ivlDays.push(Math.floor(card.intervalSecs / 86400));
      nowMs += card.intervalSecs * 1000;
    }
    assert.deepEqual(ivlDays, [0, 2, 11, 46, 163, 498, 0, 0, 2, 4, 7, 12, 21]);
  });

  it('test_repeated_correct_reviews: 10 same-day Easy reviews clamp difficulty to 1.0', () => {
    const cfg = cfgOf();
    let card = newCard();
    const baseMs = Date.parse('2022-11-29T12:30:00Z');
    for (let i = 0; i < 10; i += 1) {
      card = scheduleFsrs6(card, 'EASY', cfg, new Date(baseMs + i));
    }
    assert.equal(card.fsrsDifficulty, 1.0);
  });

  it('test_memo_state: matches py-fsrs stability 53.62691 and difficulty 6.3574867', () => {
    const cfg = cfgOf();
    const ratings = ['AGAIN', 'GOOD', 'GOOD', 'GOOD', 'GOOD', 'GOOD'];
    const deltas = [0, 0, 1, 3, 8, 21];
    let card = newCard();
    let nowMs = Date.parse('2022-11-29T12:30:00Z');
    for (let i = 0; i < ratings.length; i += 1) {
      nowMs += deltas[i] * 86400 * 1000;
      card = scheduleFsrs6(card, ratings[i], cfg, new Date(nowMs));
    }
    assert.ok(Math.abs(card.fsrsStability - 53.62691) < 1e-4, `S=${card.fsrsStability}`);
    assert.ok(Math.abs(card.fsrsDifficulty - 6.3574867) < 1e-4, `D=${card.fsrsDifficulty}`);
  });

  it('test_custom_scheduler_args: applies custom 21 weights and desiredRetention', () => {
    const params2 = [
      0.1456, 0.4186, 1.1104, 4.1315, 5.2417, 1.3098, 0.8975, 0.001,
      1.5674, 0.0567, 0.9661, 2.0275, 0.1592, 0.2446, 1.5071, 0.2272,
      2.8755, 1.234, 0.56789, 0.1437, 0.2,
    ];
    const cfg = cfgOf({ weights: params2, desiredRetention: 0.85, maxIntervalDays: 3650 });
    assert.deepEqual(cfg.fsrsConfig.weights, params2);
    assert.equal(cfg.fsrsConfig.desiredRetention, 0.85);
    const out = scheduleFsrs6(newCard(), 'EASY', cfg, new Date('2026-06-01T12:00:00Z'));
    assert.ok(Math.abs(out.fsrsStability - 4.1315) < 1e-9);
    assert.notEqual(out.intervalSecs, 691200);
  });

  it('test_good/again/hard/easy_learning_steps, test_review_state, and test_relearning', () => {
    const cfg = cfgOf();
    const t0 = Date.parse('2026-06-01T12:00:00Z');
    const a = scheduleFsrs6(newCard(), 'AGAIN', cfg, new Date(t0));
    assert.equal(a.state, 'LEARNING');
    assert.equal(a.fsrsStep, 0);
    assert.equal(a.intervalSecs, 60);

    const h = scheduleFsrs6(newCard(), 'HARD', cfg, new Date(t0));
    assert.equal(h.state, 'LEARNING');
    assert.equal(h.fsrsStep, 0);
    assert.equal(h.intervalSecs, 330);

    const e = scheduleFsrs6(newCard(), 'EASY', cfg, new Date(t0));
    assert.equal(e.state, 'REVIEW');
    assert.equal(e.fsrsStep, null);
    assert.ok(e.intervalSecs >= 86400);

    let c = scheduleFsrs6(newCard(), 'GOOD', cfg, new Date(t0));
    assert.equal(c.state, 'LEARNING');
    assert.equal(c.fsrsStep, 1);
    assert.equal(c.intervalSecs, 600);

    c = scheduleFsrs6(c, 'GOOD', cfg, c.dueDate);
    assert.equal(c.state, 'REVIEW');
    assert.equal(c.fsrsStep, null);
    assert.ok(c.intervalSecs >= 86400);

    c = scheduleFsrs6(c, 'GOOD', cfg, c.dueDate);
    assert.equal(c.state, 'REVIEW');
    assert.ok(c.intervalSecs >= 86400);

    c = scheduleFsrs6(c, 'AGAIN', cfg, c.dueDate);
    assert.equal(c.state, 'RELEARNING');
    assert.equal(c.fsrsStep, 0);
    assert.equal(c.intervalSecs, 600);
    assert.equal(c.lapseCount, 1);

    c = scheduleFsrs6(c, 'AGAIN', cfg, c.dueDate);
    assert.equal(c.state, 'RELEARNING');
    assert.equal(c.fsrsStep, 0);
    assert.equal(c.intervalSecs, 600);
    assert.equal(c.lapseCount, 2);

    c = scheduleFsrs6(c, 'GOOD', cfg, c.dueDate);
    assert.equal(c.state, 'REVIEW');
    assert.equal(c.fsrsStep, null);
    assert.ok(c.intervalSecs >= 86400);
  });

  it('test_no_learning_steps, test_no_relearning_steps, and test_one_card_multiple_schedulers', () => {
    const t0 = Date.parse('2026-06-01T12:00:00Z');
    const noLearn = cfgOf({ learningStepsMinutes: [] });
    const nl = scheduleFsrs6(newCard(), 'AGAIN', noLearn, new Date(t0));
    assert.equal(nl.state, 'REVIEW');
    assert.equal(nl.fsrsStep, null);
    assert.ok(nl.intervalSecs >= 86400);

    const noRelearn = cfgOf({ relearningStepsMinutes: [] });
    let nr = scheduleFsrs6(newCard(), 'EASY', noRelearn, new Date(t0));
    nr = scheduleFsrs6(nr, 'AGAIN', noRelearn, nr.dueDate);
    assert.equal(nr.state, 'REVIEW');
    assert.equal(nr.fsrsStep, null);
    assert.ok(nr.intervalSecs >= 86400);

    const l2 = cfgOf({ learningStepsMinutes: [1, 10] });
    const l1 = cfgOf({ learningStepsMinutes: [1] });
    const r2 = cfgOf({ relearningStepsMinutes: [1, 10] });
    const r1 = cfgOf({ relearningStepsMinutes: [1] });

    let card = scheduleFsrs6(newCard(), 'GOOD', l2, new Date(t0));
    assert.equal(card.state, 'LEARNING');
    assert.equal(card.fsrsStep, 1);

    // Card at step 1 moved to 1-step scheduler: Hard graduates directly to REVIEW
    const overflowGrad = scheduleFsrs6(card, 'HARD', l1, new Date(t0 + 60_000));
    assert.equal(overflowGrad.state, 'REVIEW');
    assert.equal(overflowGrad.fsrsStep, null);

    // Again on 1-step scheduler resets to step 0
    card = scheduleFsrs6(card, 'AGAIN', l1, new Date(t0 + 60_000));
    assert.equal(card.state, 'LEARNING');
    assert.equal(card.fsrsStep, 0);

    card = scheduleFsrs6(card, 'HARD', noLearn, new Date(t0 + 120_000));
    assert.equal(card.state, 'REVIEW');
    assert.equal(card.fsrsStep, null);

    card = scheduleFsrs6(card, 'AGAIN', r2, new Date(t0 + 180_000));
    assert.equal(card.state, 'RELEARNING');
    assert.equal(card.fsrsStep, 0);

    card = scheduleFsrs6(card, 'GOOD', r2, new Date(t0 + 240_000));
    assert.equal(card.state, 'RELEARNING');
    assert.equal(card.fsrsStep, 1);

    const reOverflowGrad = scheduleFsrs6(card, 'HARD', r1, new Date(t0 + 300_000));
    assert.equal(reOverflowGrad.state, 'REVIEW');
    assert.equal(reOverflowGrad.fsrsStep, null);

    card = scheduleFsrs6(card, 'AGAIN', r1, new Date(t0 + 300_000));
    assert.equal(card.state, 'RELEARNING');
    assert.equal(card.fsrsStep, 0);

    card = scheduleFsrs6(card, 'HARD', noRelearn, new Date(t0 + 360_000));
    assert.equal(card.state, 'REVIEW');
    assert.equal(card.fsrsStep, null);
  });

  it('test_maximum_interval, test_stability_lower_bound, test_same_day_hard, test_long_term_relearning', () => {
    const t0 = Date.parse('2026-06-01T12:00:00Z');
    const maxCfg = cfgOf({ maxIntervalDays: 100 });
    let c = newCard();
    let now = new Date(t0);
    for (const ans of ['EASY', 'GOOD', 'EASY', 'GOOD']) {
      c = scheduleFsrs6(c, ans, maxCfg, now);
      assert.ok(c.intervalSecs <= 100 * 86400);
      now = c.dueDate;
    }
    assert.equal(c.intervalSecs, 100 * 86400);

    // 1,000 consecutive AGAIN reviews 1d late -> stability >= 0.001
    const defCfg = cfgOf();
    c = newCard();
    now = new Date(t0);
    for (let i = 0; i < 1000; i += 1) {
      c = scheduleFsrs6(c, 'AGAIN', defCfg, now);
      assert.ok(Number.isFinite(c.fsrsStability) && c.fsrsStability >= 0.001);
      now = new Date(c.dueDate.getTime() + 86400 * 1000);
    }

    // Same-day Hard does not decrease stability
    const noLearn = cfgOf({ learningStepsMinutes: [] });
    const sd1 = scheduleFsrs6(newCard(), 'GOOD', noLearn, new Date('2026-01-01T00:00:00Z'));
    const sd2 = scheduleFsrs6(sd1, 'HARD', noLearn, new Date('2026-01-01T00:01:00Z'));
    assert.equal(sd2.fsrsStability, sd1.fsrsStability);

    // Long-term stability in RELEARNING when reviewed 1 day late
    let lt = scheduleFsrs6(newCard(), 'EASY', defCfg, new Date(t0));
    lt = scheduleFsrs6(lt, 'AGAIN', defCfg, lt.dueDate);
    const shortG = scheduleFsrs6(lt, 'GOOD', defCfg, lt.dueDate);
    const longG = scheduleFsrs6(lt, 'GOOD', defCfg, new Date(lt.dueDate.getTime() + 86400 * 1000));
    assert.equal(longG.state, 'REVIEW');
    assert.ok(longG.fsrsStability > shortG.fsrsStability);
  });

  it('test_scheduler_parameter_validation rejects out-of-bounds and wrong-length vectors', () => {
    assert.equal(areValidFsrs6Weights([...FSRS6_DEFAULT_WEIGHTS]), true);
    const tooHigh = [...FSRS6_DEFAULT_WEIGHTS]; tooHigh[6] = 100;
    const tooLow = [...FSRS6_DEFAULT_WEIGHTS]; tooLow[10] = -42;
    const twoBad = [...FSRS6_DEFAULT_WEIGHTS]; twoBad[0] = 0; twoBad[3] = 101;
    const badCases = [
      tooHigh, tooLow, twoBad, [], FSRS6_DEFAULT_WEIGHTS.slice(0, -1), [...FSRS6_DEFAULT_WEIGHTS, 1, 2, 3],
    ];
    for (const bad of badCases) {
      assert.equal(areValidFsrs6Weights(bad), false);
      assert.deepEqual(validateFsrs6Weights(bad), [...FSRS6_DEFAULT_WEIGHTS]);
    }
  });

  it('test_learning/relearning_card_rate_hard_one_and_two_steps', () => {
    const t0 = new Date('2026-06-01T12:00:00Z');
    const h1 = scheduleFsrs6(newCard(), 'HARD', cfgOf({ learningStepsMinutes: [10] }), t0);
    assert.equal(h1.state, 'LEARNING');
    assert.equal(h1.fsrsStep, 0);
    assert.equal(h1.intervalSecs, 900);

    const l2 = cfgOf({ learningStepsMinutes: [1, 10] });
    const lg = scheduleFsrs6(newCard(), 'GOOD', l2, t0);
    const lh = scheduleFsrs6(lg, 'HARD', l2, lg.dueDate);
    assert.equal(lh.state, 'LEARNING');
    assert.equal(lh.fsrsStep, 1);
    assert.equal(lh.intervalSecs, 600);

    const r1 = cfgOf({ relearningStepsMinutes: [10] });
    let re1 = scheduleFsrs6(newCard(), 'EASY', r1, t0);
    re1 = scheduleFsrs6(re1, 'AGAIN', r1, re1.dueDate);
    re1 = scheduleFsrs6(re1, 'HARD', r1, re1.dueDate);
    assert.equal(re1.state, 'RELEARNING');
    assert.equal(re1.fsrsStep, 0);
    assert.equal(re1.intervalSecs, 900);

    const r2 = cfgOf({ relearningStepsMinutes: [1, 10] });
    let re2 = scheduleFsrs6(newCard(), 'EASY', r2, t0);
    re2 = scheduleFsrs6(re2, 'AGAIN', r2, re2.dueDate);
    re2 = scheduleFsrs6(re2, 'HARD', r2, re2.dueDate);
    assert.equal(re2.state, 'RELEARNING');
    assert.equal(re2.fsrsStep, 0);
    assert.equal(re2.intervalSecs, 330);
    re2 = scheduleFsrs6(re2, 'GOOD', r2, re2.dueDate);
    assert.equal(re2.fsrsStep, 1);
    assert.equal(re2.intervalSecs, 600);
    re2 = scheduleFsrs6(re2, 'HARD', r2, re2.dueDate);
    assert.equal(re2.fsrsStep, 1);
    assert.equal(re2.intervalSecs, 600);
    re2 = scheduleFsrs6(re2, 'EASY', r2, new Date(re2.lastReviewedAt));
    assert.equal(re2.state, 'REVIEW');
    assert.equal(re2.fsrsStep, null);
  });

  it('test_reschedule_card_* replay consistency across parameters, retention, and learning steps', () => {
    const defCfg = cfgOf();
    let base = newCard();
    let ts = Date.parse('2022-11-29T12:30:00Z');
    const logTimes = [];
    for (const r of TEST_RATINGS_1) {
      logTimes.push(ts);
      base = scheduleFsrs6(base, r, defCfg, new Date(ts));
      ts += base.intervalSecs * 1000;
    }

    const replay = (cfg) => {
      let c = newCard();
      for (let i = 0; i < TEST_RATINGS_1.length; i += 1) {
        c = scheduleFsrs6(c, TEST_RATINGS_1[i], cfg, new Date(logTimes[i]));
      }
      return c;
    };

    const same = replay(defCfg);
    assert.equal(same.state, base.state);
    assert.equal(same.intervalSecs, base.intervalSecs);
    assert.equal(same.fsrsStability, base.fsrsStability);
    assert.equal(same.fsrsDifficulty, base.fsrsDifficulty);

    const diffParams = [
      0.12340357383516173, 1.2931, 2.397673571899466, 8.2956, 6.686820427099132,
      0.45021679958387956, 3.077875127553957, 0.053520395733247045, 1.6539992229052127,
      0.1466206769107436, 0.6300772488850335, 1.611965002575047, 0.012840136810798864,
      0.34853762746216305, 1.8878958285806287, 0.8546376191171063, 1.8729,
      0.6748536823468675, 0.20451266082721842, 0.22622814695113844, 0.46030603398979064,
    ];
    const diffP = replay(cfgOf({ weights: diffParams }));
    assert.equal(diffP.state, base.state);
    assert.notEqual(diffP.fsrsStability, base.fsrsStability);
    assert.notEqual(diffP.fsrsDifficulty, base.fsrsDifficulty);

    const lowerRet = replay(cfgOf({ desiredRetention: 0.8 }));
    assert.equal(lowerRet.fsrsStability, base.fsrsStability);
    assert.equal(lowerRet.fsrsDifficulty, base.fsrsDifficulty);
    assert.ok(lowerRet.intervalSecs > base.intervalSecs);

    const manySteps = replay(cfgOf({ learningStepsMinutes: Array(13).fill(1) }));
    assert.equal(manySteps.state, 'LEARNING');
    assert.equal(manySteps.fsrsStability, base.fsrsStability);
    assert.ok(manySteps.intervalSecs < base.intervalSecs);
  });
});

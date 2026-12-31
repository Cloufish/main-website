// What the website adds to the profile README: the rack, and the pictures of each app.
// Names, descriptions, links and tools come from the README's own settings (see update.ts).

export interface Shot {
  /** File name in static/images, without its ending. */
  file: string;
  /** What the picture shows, for people who can't see it. */
  alt: string;
  /** The line under the picture. */
  text: string;
  /** There is a second version for dark pages, with -dark in its name. */
  dark?: boolean;
  /** No frame, for pictures with a transparent background. */
  bare?: boolean;
  /** A silent clip instead of a picture: file-light.mp4 and file-dark.mp4, this many pixels in size. */
  clip?: [number, number];
}

/** What stands in the rack, from the README of k8s-home-ops. */
export const cluster: [string, string[]][] = [
  ["Deploys", ["Flux", "Renovate", "SOPS"]],
  ["Traffic", ["NGINX Ingress", "cert-manager", "OAuth2-Proxy", "Cloudflare Tunnel"]],
  ["Storage", ["Longhorn", "CloudNativePG"]],
  ["Monitoring", ["Prometheus", "Grafana", "Loki", "Alloy", "Karma"]],
  ["Upkeep", ["Reloader", "Reflector", "Goldilocks", "Descheduler"]],
  ["Backups", ["AWS S3", "TrueNAS"]],
];

/** The second rack, from docker-nas-home-ops. */
export const swarm: [string, string[]][] = [
  ["Deploys", ["Ansible", "n8n", "Renovate"]],
  ["Traffic", ["Traefik", "Cloudflare Tunnel"]],
  ["Home", ["Home Assistant", "Music Assistant"]],
  ["Media", ["Jellyfin", "Audiobookshelf", "PodFetch", "PhotoPrism"]],
  ["Everyday", ["Tandoor", "Syncthing"]],
  ["Monitoring", ["Alloy", "cAdvisor", "node-exporter"]],
  ["Backups", ["Duplicati"]],
];
export const nas = "NAS";

/** The machines underneath, from infrastructure-repo. */
export const machines: [string, number][] = [["HAProxy", 2], ["Control plane", 3], ["Worker", 3]];
export const ground = "Proxmox";

/** Phone screens, in rows of five on a computer. Fifteen pictures fill three rows. */
export const phones: Record<string, Shot[]> = {
  "vocabsieve-mobile": [
    {
      file: "vocabsieve-mobile-transcript",
      alt:
        "The player with Kafka’s Die Verwandlung. The current sentence is marked yellow, and unknown words are blue or amber.",
      text: "The transcript follows the audio. Blue words aren’t in Anki yet.",
    },
    {
      file: "vocabsieve-mobile-lookup",
      alt:
        "A card on top of the transcript with the word Ungeziefer, its definition, its sentence and an Add note button.",
      text: "Tap a word, and playback waits while you read what it means.",
    },
    {
      file: "vocabsieve-mobile-card-top",
      alt: "The full card before it is sent: sentence, word, a switch for the dictionary form, and two definitions.",
      text: "Change anything on the card before it goes out.",
    },
    {
      file: "vocabsieve-mobile-anki-card",
      alt: "The finished card in AnkiDroid, with the definition of Ungeziefer and two buttons that play audio.",
      text: "The finished card in AnkiDroid, with audio cut from the book.",
    },
    {
      file: "vocabsieve-mobile-library",
      alt: "The library, with Die Verwandlung at the top, the sentence it was left at, and three more books.",
      text: "The library opens at the sentence you stopped at.",
    },
    {
      file: "vocabsieve-mobile-reader",
      alt: "The e-book reader showing Kafka’s Der Prozess with coloured words.",
      text: "E-books get the same lookups and the same colours.",
    },
    {
      file: "vocabsieve-mobile-reader-dark",
      alt: "The same page of Der Prozess in the dark theme.",
      text: "The reader at night.",
    },
    {
      file: "vocabsieve-mobile-reader-paper",
      alt: "The same page of Der Prozess on a cream background.",
      text: "The reader on paper.",
    },
    {
      file: "vocabsieve-mobile-statistics",
      alt: "The Listening window: a grid of days shaded by listening time, with averages, streaks and card counts.",
      text: "Listening time, day by day.",
    },
    {
      file: "vocabsieve-mobile-daily-goal",
      alt: "The player settings: a daily listening goal of 30 minutes, and a choice of times for an evening reminder.",
      text: "Set a daily goal, with a reminder in the evening.",
    },
    {
      file: "vocabsieve-mobile-player-find",
      alt: "Searching a chapter for zimmer, with one line found.",
      text: "Search a chapter for something you heard.",
    },
    {
      file: "vocabsieve-mobile-player-bookmarks",
      alt: "Two bookmarks, each with its sentence, chapter and time.",
      text: "Bookmark a sentence now, make the card later.",
    },
    {
      file: "vocabsieve-mobile-player-speed",
      alt: "The playback speed over the transcript, with buttons from 0.75 to 2.0 and a slider.",
      text: "Slow the reader down, or speed them up.",
    },
    {
      file: "vocabsieve-mobile-download-dictionaries",
      alt: "A list of free dictionaries for German, with their sizes and licences.",
      text: "Free dictionaries, for lookups without internet.",
    },
    {
      file: "vocabsieve-mobile-library-all",
      alt: "All books in alphabetical order. One of them is a collection of three books.",
      text: "Books and collections, each with its progress.",
    },
  ],
  "record-to-fit": [
    {
      file: "record-to-fit-today",
      alt: "The Workout tab: today’s Pull day with a Start button, a 40-workout streak and a training calendar.",
      text: "Today’s workout, and the month around it.",
    },
    {
      file: "record-to-fit-workout",
      alt: "Logging a barbell row: 80 kg for 8 reps, plates per side, effort rating and a large Done button.",
      text: "Weight and reps are filled in from last time, with the plates to load.",
    },
    {
      file: "record-to-fit-rest",
      alt: "The rest timer in dark mode, counting down from two minutes, with pause, plus 30 seconds and skip.",
      text: "The rest alarm goes off on time, even with the screen off.",
    },
    {
      file: "record-to-fit-set-timer",
      alt: "Plank, set 1 of 3: 0:32 left on the timer, with pause, Restart and Done.",
      text: "Timed sets count down and save themselves.",
    },
    {
      file: "record-to-fit-summary",
      alt: "Workout summary: 58 minutes, 16 sets, 6,090 kg and three new bench press records.",
      text: "What you did, and which records you broke.",
    },
    {
      file: "record-to-fit-exercise",
      alt: "Barbell squat: the heaviest weight rises from 100 to 122.5 kg over three months, above a list of records.",
      text: "Every exercise has its own chart and records.",
    },
    {
      file: "record-to-fit-muscles",
      alt: "Training volume and sets for each muscle over the last four weeks, in dark mode.",
      text: "Volume per muscle, to spot what you undertrain.",
    },
    {
      file: "record-to-fit-recovery",
      alt: "The muscle recovery card, showing that the chest will be fresh in 14 hours, above a list of routines.",
      text: "Which muscles are still tired.",
    },
    {
      file: "record-to-fit-overview",
      alt: "Overview: a consistency heatmap and a chart of weekly training volume.",
      text: "Months of training at a glance.",
    },
    {
      file: "record-to-fit-library",
      alt: "The exercise library, with a drawing of the exercise on every card.",
      text: "876 exercises, by muscle and equipment.",
    },
    {
      file: "record-to-fit-exercise-top",
      alt:
        "The bench press page: a moving drawing of the lift, the muscles it works, equipment, a note and the set type.",
      text: "How it’s done, and the muscles it works.",
    },
    {
      file: "record-to-fit-routine-editor",
      alt: "Editing Push day: name, colours, times per week, a linked warm-up and five exercises.",
      text: "Routines, with sets, rests and a linked warm-up.",
    },
    {
      file: "record-to-fit-calendar",
      alt: "The training calendar with trained, missed, skipped, moved and planned days.",
      text: "Days can be skipped or moved.",
    },
    {
      file: "record-to-fit-fitness",
      alt: "A five-sided chart of strength, endurance, cardio, flexibility and body fat, each with a score.",
      text: "How fit you are, compared with three months ago.",
    },
    {
      file: "record-to-fit-achievements",
      alt: "Achievements with earned dates and progress bars.",
      text: "Achievements for turning up.",
    },
  ],
};

/** Windows and cards go in rows. The pictures in a row are equally tall. */
export const walls: Record<string, Shot[][]> = {
  "wordwise": [
    [
      {
        file: "wordwise-card",
        alt:
          "Front and back of an Anki card for the German word der Leuchtturm. The back shows its gender, a picture of a lighthouse, the translated sentence and the plural.",
        text: "You add the word and a sentence. Wordwise fills in the rest.",
        bare: true,
      },
      {
        file: "wordwise-genders",
        alt: "The backs of three cards: der Baum in blue, die Blume in red and das Buch in green.",
        text: "Blue for masculine, red for feminine, green for neuter.",
        bare: true,
      },
    ],
    [
      {
        file: "wordwise-examples",
        alt: "Example cards for la luz in Spanish, 食べる in Japanese, het schip in Dutch and كِتَاب in Arabic.",
        text: "The same cards in Spanish, Japanese, Dutch and Arabic.",
        bare: true,
      },
      {
        file: "wordwise-editor",
        alt:
          "Anki’s Add window twice. On the left only the word and its definition. On the right, after one click, also a picture, the frequency, the gender and the IPA.",
        text: "Before and after one click in Anki’s editor.",
        dark: true,
      },
    ],
    [
      {
        file: "wordwise-profile",
        alt: "The profile window: the fields to read and to fill, beside an example card with those fields filled in.",
        text: "Choose the fields, and watch the card change.",
        dark: true,
      },
      {
        file: "wordwise-settings",
        alt: "The settings with a German, a Spanish and a Japanese profile, each with a small book cover.",
        text: "A profile for each language.",
        dark: true,
      },
      {
        file: "wordwise-browser",
        alt: "Anki’s Browser with all notes selected and the menu entry Wordwise: Fetch All Fields marked.",
        text: "Fill all the cards you select.",
        dark: true,
      },
    ],
    [
      {
        file: "wordwise-fill-ask",
        alt: "Wordwise found 12 notes with missing fields. It lists the blanks and asks whether to fill them now.",
        text: "It asks before it changes anything.",
        dark: true,
      },
      {
        file: "wordwise-fill-summary",
        alt: "A summary that counts, for each field, how many were set and how many weren’t found.",
        text: "Afterwards, it says what it couldn’t find.",
        dark: true,
      },
      {
        file: "wordwise-sort-ask",
        alt: "Wordwise found 12 new cards to sort by frequency. The buttons are Yes and No.",
        text: "New cards, most common words first.",
        dark: true,
      },
    ],
  ],
  "sottovoce": [
    [
      {
        file: "sottovoce-clip",
        alt:
          "The app transcribing three audiobook files, one after another. The words appear in a yellow caption while they are written.",
        text: "You can read along while the subtitles are written.",
        clip: [1350, 900],
      },
      {
        file: "sottovoce-themes",
        alt: "The app’s four themes, Black, Green, Red and Purple, each in a light and a dark version.",
        text: "Four themes, light and dark.",
        bare: true,
      },
    ],
    [
      {
        file: "sottovoce-profiles",
        alt: "The Profiles page: a list of profiles, and the name, language and watched folders of the French one.",
        text: "Each language has its own folders to watch.",
        dark: true,
      },
      {
        file: "sottovoce-log",
        alt: "The Log page, with a line for each file that was started, saved or failed.",
        text: "Eleven minutes of audio, subtitled in 36 seconds.",
        dark: true,
      },
    ],
    [
      {
        file: "sottovoce-settings",
        alt: "The Settings page with its three parts: Transcribing, App, and Speech models in WSL.",
        text: "The speech models run on your own computer.",
        dark: true,
      },
      {
        file: "sottovoce-done",
        alt: "The Done list with the columns File, Folder and Result, and an Open folder button in each row.",
        text: "What came out of each file.",
        dark: true,
      },
    ],
  ],
};

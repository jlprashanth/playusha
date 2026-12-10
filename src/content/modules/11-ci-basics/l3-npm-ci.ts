import { defineLesson } from '../../curriculum';
import { npmCiMismatch, npmCiTilde, npmInstallResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`npm install` follows `package-lock.json` when it matches `package.json`. When they disagree, it quietly rewrites the lock file and carries on. With no lock file, it takes the newest version each range allows. `npm ci` does none of that. It installs exactly what the lock file says, and it stops with an error if `package.json` disagrees. So a pipeline on `npm install` can turn red overnight, because a dependency published a new minor version. A pipeline on `npm ci` builds the same tree every night.',
        te: '`npm install` `package-lock.json` `package.json` tho match ayinappudu daanini follow chesthundi. Rendu opukonappudu, adi lock file ni chappudu lekunda marchi munduku velthundi. Lock file lekapothe, prathi range ichche kotha version teesukuntundi. `npm ci` aa pani emi cheyyadu. Lock file chebithe exact ga adi install chesthundi, `package.json` opukokapothe error tho aagipothundi. So `npm install` meeda unna pipeline raatri lopala red avvachu, endukante oka dependency kotha minor version publish chesindi. `npm ci` meeda unna pipeline prathi raatri same tree build chesthundi.',
      },
      code: {
        lang: 'bash',
        code: `npm install   # may change package-lock.json, and never stops over a mismatch
npm ci        # clears node_modules, installs the lock file exactly, stops on a mismatch`,
      },
      selenium: {
        java: {
          lang: 'text',
          filename: 'pom.xml',
          code: `<dependency>
  <artifactId>selenium-java</artifactId>
  <version>4.27.0</version>   <!-- one exact version -->
</dependency>`,
        },
        playwright: {
          lang: 'text',
          filename: 'package.json and package-lock.json',
          code: `"@playwright/test": "^1.65.0"      // package.json: a range
@playwright/test 1.65.2             // package-lock.json: the version chosen`,
        },
        note: {
          en: 'A Maven pom usually names one exact version. A package.json names a range, and the lock file records which version was chosen. `npm ci` obeys the lock file, so it behaves like Maven\'s exact version.',
          te: 'Maven pom lo sadharanam oka exact version untundi. package.json lo range untundi, lock file ye version ennukunnado record chesthundi. `npm ci` lock file ni paatistundi, so adi Maven exact version laage pani chesthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A teammate raised the range in `package.json` but forgot to commit the new lock file. Tonight CI runs `npm install`. Tomorrow it runs `npm ci`. **What does each one do, and is the run green or red?**',
        te: 'Oka teammate `package.json` lo range penchi, kotha lock file ni commit cheyyadam marchipoyaadu. Ee raatri CI `npm install` run chesthundi. Repu `npm ci` run chesthundi. **Prathidi emi chesthundi, run green aa red aa?**',
      },
      code: {
        lang: 'text',
        filename: 'what is in the repository',
        code: `package.json        "@playwright/test": "^1.65.0"
package-lock.json   @playwright/test 1.60.0    (committed last month)`,
      },
      nudge: {
        en: 'The range allows 1.65.2 and the lock file says 1.60.0. Which command trusts the lock file, and which one checks it?',
        te: 'Range 1.65.2 ki oppukuntundi, lock file 1.60.0 antundi. Ye command lock file ni nammutundi, ye command daanini check chesthundi?',
      },
      reveal: {
        en: '**`npm install` is green, and it changes the lock file.** It sees the disagreement, installs 1.65.2, and rewrites the lock file on the runner. The repository still holds 1.60.0. CI tests one version and your laptop another, and nothing tells you.\n\n**`npm ci` is red.** It stops with `EUSAGE` and says `Invalid: lock file\'s @playwright/test@1.60.0 does not satisfy @playwright/test@1.65.2`.\n\nThe red run happens on the push that caused it, and the message names the cause. That is a better morning than a mystery.',
        te: '**`npm install` green, lock file ni marchesthundi.** Adi rendu opukonnatlu chusi, 1.65.2 install chesi, runner meeda lock file ni marchesthundi. Repository lo ippatiki 1.60.0 undi. CI oka version ni, nee laptop inkoka version ni test chesthayi, evaru chepparu.\n\n**`npm ci` red.** Adi `EUSAGE` tho aagipoyi `Invalid: lock file\'s @playwright/test@1.60.0 does not satisfy @playwright/test@1.65.2` antundi.\n\nRed run daanini tecchina push meeda avthundi, message cause peru chebuthundi. Adi oka rahasyam kante manchi udayam.',
      },
    },

    /* 3. Do: read the error, pick the fix */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'The Show step says `npm ci` stops when the files disagree. She has to read a real error, work out which file is behind, and choose the fix that restores agreement without hiding it. Switching to `npm install` and deleting the lock file both make the red go away and lose the pin. Re-running changes nothing. Only regenerating and committing the lock file fixes the cause.',
      prompt: {
        en: 'CI is red with the error shown here. A teammate says: "Change the step to `npm install`, then it stops complaining." **What is the fix that keeps the pipeline reliable?**',
        te: 'CI ikkada chupinchina error tho red ga undi. Oka teammate: "Step ni `npm install` ki maarchu, appudu complain cheyyadu" antaadu. **Pipeline ni reliable ga unche fix edi?**',
      },
      context: { lang: 'text', filename: 'the install step', code: npmCiMismatch },
      options: [
        {
          label: {
            en: 'Change the step to `npm install`, so CI installs whatever versions it can.',
            te: 'Step ni `npm install` ki maarchu, appudu CI ki dorikina versions install chesthundi.',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at what goes away. The error is gone, but so is the check. CI would install 1.65.2 while the lock file says 1.60.0, and nobody would see it.',
            te: 'Daggaraki vachav — emi povadam chudu. Error poyindi, check kuda poyindi. Lock file 1.60.0 antunte CI 1.65.2 install chesthundi, evariki kanipinchadu.',
          },
        },
        {
          label: {
            en: 'Delete `package-lock.json` and commit without it, so there is nothing to disagree.',
            te: '`package-lock.json` delete chesi adi lekunda commit chey, appudu disagree ayye daani ledu.',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at what `npm ci` needs. Without a lock file it will not run at all, and `npm install` would take the newest version of everything on every run.',
            te: 'Daggaraki vachav — `npm ci` ki emi kavalo chudu. Lock file lekapothe adi asalu run avvadu, `npm install` prathi run lo anni ti newest version teesukuntundi.',
          },
        },
        {
          label: {
            en: 'Re-run the job, because it may go green the second time without any change.',
            te: 'Job ni malli run chey, endukante e maarpu lekundane rendosaari green avvachu.',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the inputs. Both files are the same on the second run, so `npm ci` reads the same disagreement and stops at the same place.',
            te: 'Daggaraki vachav — inputs chudu. Rendosaari kuda rendu files same, so `npm ci` same disagreement chadivi, same chota aagipothundi.',
          },
        },
        {
          label: {
            en: 'Run `npm install` on your laptop, check `package-lock.json`, commit it and push.',
            te: 'Nee laptop lo `npm install` run chesi, `package-lock.json` chusi, commit chesi push chey.',
          },
          correct: true,
          feedback: {
            en: 'The lock file was the file behind. Regenerating it and committing makes both files agree, and `npm ci` goes green on the version you meant to test.',
            te: 'Venuka padina file lock file. Daanini regenerate chesi commit chesthe rendu files agree avthayi, nuvvu test cheyyalanukunna version meeda `npm ci` green avthundi.',
          },
        },
      ],
      hints: [
        {
          en: 'Read the `Invalid:` lines. One file says 1.60.0 and the other asks for 1.65.2. Which file is the one that is behind?',
          te: '`Invalid:` lines chaduvu. Oka file 1.60.0 antundi, inkokati 1.65.2 adugutundi. Ye file venuka undi?',
        },
        {
          en: 'The lock file is what is behind. Ask which reply brings it up to date, and which replies only silence the message.',
          te: 'Venuka undedi lock file. Ye reply daanini update chesthundo, ye replies message ni matrame aaputhayo chudu.',
        },
        {
          text: {
            en: 'On your laptop run `npm install`, check what changed in `package-lock.json`, commit it and push.',
            te: 'Nee laptop lo `npm install` run chesi, `package-lock.json` lo emi maarindo chusi, commit chesi push chey.',
          },
          why: {
            en: 'The error asks for exactly this: "Please update your lock file with `npm install`". The commit makes the repository agree with itself, which is what `npm ci` checks.',
            te: 'Error ide adugutundi: "Please update your lock file with `npm install`". Commit repository ni daanito daaniki agree chesthundi, `npm ci` check chesedi adi.',
          },
        },
      ],
      success: {
        en: 'The error was a check doing its job. The fix is to bring the lock file up to date, so the repository agrees with itself.',
        te: 'Error oka check tana pani chesindi. Fix lock file ni update cheyyadam, so repository daanito daaniki agree avthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why does a CI pipeline use `npm ci`? How could `npm install` turn it red overnight, with no change to your code?',
        te: 'Nee maatallo cheppu: CI pipeline `npm ci` enduku vaadutundi? Nee code maaraka pothe kuda `npm install` daanini raatri lopala ela red cheyyagaladu?',
      },
      starter: {
        en: 'npm ci installs exactly… npm install can pick…',
        te: 'npm ci exact ga install chesthundi… npm install teeskovachu…',
      },
      modelAnswer: {
        en: '`npm ci` installs exactly the versions in the lock file, and it stops if `package.json` disagrees. Every run builds the same tree, so a change in the result comes from your code. `npm install` is allowed to change things. With no lock file it takes the newest version each range allows. A dependency may publish a new minor version overnight. Tonight\'s run installs it. A new bug or a changed behaviour can then turn the run red, with no commit from you. With `npm ci`, a new version arrives only when someone commits a new lock file, and that is a change you can see and undo.',
        te: '`npm ci` lock file lo unna versions ni exact ga install chesthundi, `package.json` opukokapothe aagipothundi. Prathi run same tree build chesthundi, so result maarithe adi nee code valla. `npm install` vishayalu maarchagaladu. Lock file lekapothe prathi range ichche kotha version teesukuntundi. Oka dependency raatri lopala kotha minor version publish cheyyochu. Ee raatri run daanini install chesthundi. Appudu kotha bug leka maarina behaviour nee commit lekunda run ni red cheyyagaladu. `npm ci` tho, kotha version evaraina kotha lock file commit chesinappude vasthundi, adi nuvvu chudagala, undo cheyyagala change.',
      },
      keyIdeas: [
        {
          en: '`npm ci` installs exactly the lock file, and stops if it disagrees with `package.json`',
          te: '`npm ci` lock file ni exact ga install chesthundi, `package.json` tho opukokapothe aagipothundi',
        },
        {
          en: '`npm install` can rewrite the lock file, or take the newest version in a range',
          te: '`npm install` lock file ni marchagaladu, leka range lo newest version teesukogaladu',
        },
        {
          en: 'A new version should arrive as a commit you can see, not overnight on the runner',
          te: 'Kotha version nuvvu chude commit laaga raavali, raatri runner meeda kaadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'In `ci-practice`, make the two files disagree on purpose, and see how `npm ci` and `npm install` each answer.',
        te: '`ci-practice` lo, rendu files ni kavalane disagree cheyyi, `npm ci`, `npm install` prathidi ela answer istayo chudu.',
      },
      steps: [
        {
          text: {
            en: 'First, a clean install from the lock file. This is what the runner does. It deletes `node_modules` and installs again.',
            te: 'Modata, lock file nunchi clean install. Runner chesedi ade. Adi `node_modules` delete chesi malli install chesthundi.',
          },
          command: 'npm ci',
        },
        {
          text: {
            en: 'Open `package.json`. In `devDependencies`, change `"@playwright/test": "^1.65.2"` to `"@playwright/test": "~1.64.0"`. That range allows only 1.64.x, and the lock file holds a newer version. Save the file.',
            te: '`package.json` open chey. `devDependencies` lo `"@playwright/test": "^1.65.2"` ni `"@playwright/test": "~1.64.0"` ki maarchu. Aa range 1.64.x ni matrame oppukuntundi, lock file lo inka kotha version undi. File save chey.',
          },
        },
        {
          text: {
            en: 'Run `npm ci` again.',
            te: '`npm ci` malli run chey.',
          },
          command: 'npm ci',
        },
        {
          text: {
            en: 'It stops. The message looks like this, and your version numbers may differ. npm then prints its usage text, which is cut here.',
            te: 'Adi aagipothundi. Message ilaa untundi, nee version numbers vere ga undochu. Tarvatha npm usage text print chesthundi, adi ikkada cut chesam.',
          },
          code: { lang: 'text', code: npmCiTilde },
        },
        {
          text: {
            en: 'Now run `npm install` on the same two files. It does not stop.',
            te: 'Ippudu aa rendu files meeda `npm install` run chey. Adi aagadu.',
          },
          command: 'npm install',
        },
        {
          text: {
            en: 'It looks like this. Run `git diff --stat` and see what it changed. `npm install` made the lock file agree with `package.json`, and it said nothing about it.',
            te: 'Idi ilaa untundi. `git diff --stat` run chesi daani maarpulu chudu. `npm install` lock file ni `package.json` tho agree chesindi, daani gurinchi emi cheppaledu.',
          },
          code: { lang: 'text', code: npmInstallResult },
        },
        {
          text: {
            en: 'Put everything back, from the last commit.',
            te: 'Anni last commit nunchi tirigi petti.',
          },
          command: 'git restore package.json package-lock.json; npm ci',
        },
      ],
      expect: {
        en: 'The first `npm ci` works. The second prints `EUSAGE` and `Invalid: lock file\'s …`. `npm install` works and changes both files. After the restore, `npm ci` works again.',
        te: 'Modati `npm ci` pani chesthundi. Rendodi `EUSAGE`, `Invalid: lock file\'s …` print chesthundi. `npm install` pani chesi rendu files ni marchesthundi. Restore tarvatha `npm ci` malli pani chesthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The second `npm ci` works, with no error',
            te: 'Rendodi `npm ci` error lekunda pani chesthundi',
          },
          fix: {
            en: 'Your lock file may hold a 1.64.x version, so `~1.64.0` still agrees. Pick a range below your version, such as `~1.60.0`, and run it again.',
            te: 'Nee lock file lo 1.64.x version undochu, so `~1.64.0` ippatiki agree avthundi. Nee version kante takkuva range, `~1.60.0` laanidi pettu, malli run chey.',
          },
        },
        {
          symptom: {
            en: '`git restore` says `package-lock.json` did not match any file',
            te: '`git restore` `package-lock.json` e file ki match avvaledu antundi',
          },
          fix: {
            en: 'The lock file was never committed. Run `git status`. If it shows as untracked, commit it first, with `git add package-lock.json`.',
            te: 'Lock file eppudu commit avvaledu. `git status` run chey. Adi untracked ga unte, modata `git add package-lock.json` tho commit chey.',
          },
        },
      ],
    },
  ],
});

import type { PracticeChallenge } from '../types';

/**
 * Standalone locator-gym challenges, open from the home screen at any time.
 * Easiest first. Each is judged ONLY on what her locator matches; the
 * hint-ladder answer is one example, never the expected string.
 *
 * The content checker runs every hint answer AND every `alsoWorks` locator
 * against the page, and fails if any of them does not match `target`
 * exactly. The parity test runs them through real Playwright too.
 */
export const practice: PracticeChallenge[] = [
  {
    id: 'sign-in',
    title: { en: 'The Sign in button', te: 'Sign in button' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'login',
      target: ['signin'],
      use: 'act',
      decision: 'Find a button the way a user sees it (role plus visible name) instead of by its markup.',
      prompt: {
        en: 'The test needs to click **Sign in**. Write a locator for that button.',
        te: 'Test **Sign in** ni click cheyyali. Aa button ki oka locator raayi.',
      },
      hints: [
        {
          en: 'To someone using the page, what kind of thing is it? And what does it say on it?',
          te: 'Page vaade vaallaki idi ela kanipisthundi? Daani meeda emi raasi undi?',
        },
        {
          en: '`getByRole` takes the role first, then `{ name: … }` with the words a user reads on it.',
          te: '`getByRole` mundu role teeskuntundi, tarvatha `{ name: … }` lo user chadive words.',
        },
        {
          code: "page.getByRole('button', { name: 'Sign in' })",
          why: {
            en: "A button's role is `'button'`, and its accessible name is the text on it. That is also how a screen reader finds it, so it keeps working when the markup changes.",
            te: "Button role `'button'`, daani accessible name daani meeda unna text. Screen reader kuda ilane kanukkuntundi — anduke markup maarina idi pani chesthundi.",
          },
        },
      ],
      success: {
        en: 'That matched the Sign in button and nothing else. The locator to reach for first is role plus name: it finds a button the way a user, or a screen reader, does.',
        te: 'Idi Sign in button ni matrame match chesindi. Modata try cheyyalsina locator role plus name: user, screen reader button ni ela kanukkuntaro alaage adi kanukkuntundi.',
      },
    },
  },
  {
    id: 'email',
    title: { en: 'The Email field', te: 'Email field' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'login',
      target: ['email'],
      use: 'act',
      decision: 'Choose between label, role and placeholder for a field that has all three.',
      prompt: {
        en: 'The test will type into the **Email** field. Find it.',
        te: 'Test **Email** field lo type chesthundi. Daanni kanukko.',
      },
      hints: [
        {
          en: 'What tells a person which box is for the email?',
          te: 'Ye box email kosam ani manishiki edi cheptundi?',
        },
        {
          en: 'The field has a `<label>` that says Email. There is a `getBy…` method made for exactly that.',
          te: 'Field ki Email ani `<label>` undi. Daani kosame oka `getBy…` method undi.',
        },
        {
          code: "page.getByLabel('Email')",
          why: {
            en: '`getByLabel` finds the input a label belongs to. Labels are what users read, and they rarely change when the design does.',
            te: '`getByLabel` label edi input ki chendindo daanni kanukkuntundi. Users chadivedi labels ne, design maarina avi arudu ga maaruthayi.',
          },
        },
      ],
      success: {
        en: "That's the Email field. On a form, the label is usually the steadiest thing to hold on to.",
        te: 'Idi Email field. Form lo label sadharanamga anni kanna stable ga untundi.',
      },
    },
  },
  {
    id: 'remember-me',
    title: { en: 'The Remember me checkbox', te: 'Remember me checkbox' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'login',
      target: ['remember'],
      use: 'act',
      decision: 'Work out the role of a tick box and use its label text as the name.',
      prompt: {
        en: 'Find the **Remember me** checkbox.',
        te: '**Remember me** checkbox ni kanukko.',
      },
      hints: [
        {
          en: 'It is not a button and not a textbox. What role does a tick box have?',
          te: 'Idi button kaadu, textbox kaadu. Tick box ki ye role untundi?',
        },
        {
          en: "Its role is `'checkbox'`. The words in its label become its name.",
          te: "Daani role `'checkbox'`. Daani label lo unna words daani name avthayi.",
        },
        {
          code: "page.getByRole('checkbox', { name: 'Remember me' })",
          why: {
            en: 'The checkbox sits inside its `<label>`, so the label text is its accessible name. Role plus name points at exactly one element.',
            te: 'Checkbox daani `<label>` lopala undi, anduke label text ye daani accessible name. Role plus name exactly okka element ni chupisthayi.',
          },
        },
      ],
      success: {
        en: 'Got the checkbox. Every form control has a role, and its label gives it a name.',
        te: 'Checkbox dorikindi. Prathi form control ki oka role untundi, label daaniki name isthundi.',
      },
    },
  },
  {
    id: 'forgot-password',
    title: { en: 'Forgot password?', te: 'Forgot password?' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'login',
      target: ['forgot'],
      use: 'act',
      decision: 'Notice the element has no link role and switch to finding it by its visible text.',
      prompt: {
        en: 'Find **Forgot password?** It looks like a link.',
        te: '**Forgot password?** ni kanukko. Idi link laaga kanipisthundi.',
      },
      hints: [
        {
          en: "Try `getByRole('link')` first and see what lights up.",
          te: "Mundu `getByRole('link')` try chesi, emi light avthundo chudu.",
        },
        {
          en: 'It is a `<span>` styled to look like a link, with no `href`, so it has no link role. What does it have that a user can see?',
          te: 'Idi link laaga style chesina `<span>`, `href` ledu, anduke link role ledu. User ki kanipinche edi daaniki undi?',
        },
        {
          code: "page.getByText('Forgot password?')",
          why: {
            en: "When the markup gives an element no role, its visible text still finds it. Real pages have plenty of these.",
            te: 'Markup oka element ki role ivvakapoyina, daani visible text tho kanukkovachu. Real pages lo ilantivi chaala untayi.',
          },
        },
      ],
      success: {
        en: "Found it, even though it isn't a real link. Spotting that is part of the skill.",
        te: 'Idi real link kaakapoyina kanukkunnav. Adi gurthinchadam kuda skill lo bhaagame.',
      },
    },
  },
  {
    id: 'search',
    title: { en: 'The search box', te: 'Search box' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'products',
      target: ['search'],
      use: 'act',
      decision: 'The field has no label, so getByLabel finds nothing; choose placeholder or role instead.',
      prompt: {
        en: 'Find the search box at the top of the shop.',
        te: 'Shop top lo unna search box ni kanukko.',
      },
      hints: [
        {
          en: 'Try `getByLabel` first. Does anything light up?',
          te: 'Mundu `getByLabel` try cheyyi. Edaina light avthunda?',
        },
        {
          en: 'There is no label here, only the grey hint text inside the box. That hint text is called the placeholder.',
          te: 'Ikkada label ledu, box lopala grey hint text maatrame undi. Aa hint text ni placeholder antaru.',
        },
        {
          code: "page.getByPlaceholder('Search products')",
          why: {
            en: 'With no label, the placeholder is the text a user sees for this field. `getByRole(\'searchbox\')` works here too.',
            te: "Label lenappudu, ee field ki user chuse text placeholder ye. Ikkada `getByRole('searchbox')` kuda pani chesthundi.",
          },
        },
      ],
      success: {
        en: 'That is the search box. A field with only a placeholder is common, and now you know what finds it.',
        te: 'Idi search box. Placeholder maatrame unna field common, daanini emi kanukkuntundo ippudu neeku telusu.',
      },
    },
  },
  {
    id: 'cart',
    title: { en: 'The cart link', te: 'Cart link' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'products',
      target: ['cart'],
      use: 'act',
      decision: "Work out that the link's name comes from aria-label, not from its visible icon and number.",
      prompt: {
        en: 'Find the cart link in the shop header — the one with the 🛒 and the number.',
        te: 'Shop header lo unna cart link ni kanukko — 🛒 mariyu number unnadi.',
      },
      hints: [
        {
          en: "It is a link. What is its name? Its visible text is only an icon and a number.",
          te: 'Idi link. Daani name enti? Kanipinche text oka icon, oka number maatrame.',
        },
        {
          en: 'This link has `aria-label="Cart"`. When an element has an aria-label, that becomes its accessible name.',
          te: 'Ee link ki `aria-label="Cart"` undi. Element ki aria-label unte, ade daani accessible name avuthundi.',
        },
        {
          code: "page.getByRole('link', { name: 'Cart' })",
          why: {
            en: 'The aria-label gives the link a name a screen reader can say out loud, and `getByRole` matches that same name.',
            te: 'Aria-label link ki screen reader cheppagalige name isthundi, `getByRole` ade name ni match chesthundi.',
          },
        },
      ],
      success: {
        en: 'That is the cart link. An icon-only control usually gets its name from aria-label.',
        te: 'Idi cart link. Icon maatrame unna control ki sadharanamga aria-label nundi name vasthundi.',
      },
    },
  },
  {
    id: 'product-names',
    title: { en: 'All six product names', te: 'Aaru product names' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'products',
      target: ['name-1', 'name-2', 'name-3', 'name-4', 'name-5', 'name-6'],
      use: 'count',
      decision: 'Use the heading level to separate product names from the page heading.',
      prompt: {
        en: 'The test checks there are six products. Write a locator that matches all six product **names**, and nothing else.',
        te: 'Aaru products unnayani test check chesthundi. Aaru product **names** ni maatrame match chese locator raayi.',
      },
      hints: [
        {
          en: 'Product names are headings. Is the page title a heading too?',
          te: 'Product names headings. Page title kuda heading eh na?',
        },
        {
          en: "'Audio' is an `<h1>`; each product name is an `<h2>`. `getByRole('heading')` has an option for exactly that.",
          te: "'Audio' oka `<h1>`; prathi product name oka `<h2>`. `getByRole('heading')` ki daani kosame oka option undi.",
        },
        {
          code: "page.getByRole('heading', { level: 2 })",
          why: {
            en: '`level: 2` keeps only `<h2>` headings, which leaves out the page title. Strict mode does not apply here, because `toHaveCount` is meant to look at many elements.',
            te: '`level: 2` `<h2>` headings ni maatrame unchutundi, page title ni vadilesthundi. Ikkada strict mode apply avvadu, endukante `toHaveCount` chaala elements ni chudataniki.',
          },
        },
      ],
      success: {
        en: 'All six names, nothing else. Many matches are fine when the test is counting.',
        te: 'Aaru names, inkemi ledu. Test count chesthunnappudu chaala matches parledu.',
      },
    },
  },
  {
    id: 'add-headphones',
    title: { en: 'Add to cart, Wireless Headphones only', te: 'Add to cart, Wireless Headphones di maatrame' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'products',
      target: ['add-headphones'],
      use: 'act',
      decision: 'Scope to one card by its text before looking for the button, because the button text repeats on every card.',
      prompt: {
        en: 'Find the **Add to cart** button on the **Wireless Headphones** card only.',
        te: '**Wireless Headphones** card meeda unna **Add to cart** button ni maatrame kanukko.',
      },
      hints: [
        {
          en: 'Start with what is on every card, then keep only the card you want.',
          te: 'Prathi card lo unna danitho start cheyyi, tarvatha nuvvu kaavalsina card ni matrame unchu.',
        },
        {
          en: '`.filter({ hasText: … })` keeps only the cards whose text contains something. Then look for the button *inside* that card.',
          te: '`.filter({ hasText: … })` aa text unna cards ni maatrame unchutundi. Tarvatha aa card *lopala* button kosam chudu.',
        },
        {
          code: "page.getByTestId('product-card').filter({ hasText: 'Wireless Headphones' }).getByRole('button')",
          why: {
            en: 'The filter narrows six cards down to one, so the button inside it is unique. It keeps pointing at the same card if the grid is sorted differently.',
            te: 'Filter aaru cards ni okkatiki taggisthundi, anduke daani lopala button unique. Grid vere order lo unna ade card ni chupisthundi.',
          },
        },
      ],
      success: {
        en: 'Exactly one button, on the Wireless Headphones card. Picking the card by its text and then looking inside it is a pattern that comes up constantly in real tests.',
        te: 'Exactly okka button, Wireless Headphones card meeda. Card ni daani text tho pattukuni, tarvatha daani lopala vethakadam — real tests lo ee pattern chaala sarlu vasthundi.',
      },
    },
  },
  {
    id: 'add-cable',
    title: { en: 'Add to cart, USB-C Cable', te: 'Add to cart, USB-C Cable' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'products',
      target: ['add-cable'],
      use: 'act',
      decision: "Notice getByRole('button') misses this one, and fall back to text inside the scoped card.",
      prompt: {
        en: 'Find **Add to cart** on the **USB-C Cable** card.',
        te: '**USB-C Cable** card meeda **Add to cart** ni kanukko.',
      },
      hints: [
        {
          en: "Scope to the card first, like before. Then check: does `getByRole('button')` find anything inside it?",
          te: "Mundu laage card ki scope cheyyi. Tarvatha chudu: daani lopala `getByRole('button')` ki edaina dorukuthunda?",
        },
        {
          en: 'On this card, Add to cart is a `<div>` styled like a button. It has no button role, so look for it by its text inside the card.',
          te: 'Ee card lo Add to cart button laaga style chesina `<div>`. Daaniki button role ledu, anduke card lopala daani text tho vethuku.',
        },
        {
          code: "page.getByTestId('product-card').filter({ hasText: 'USB-C Cable' }).getByText('Add to cart')",
          why: {
            en: "Scoping to the card makes the text unique, and `getByText` does not care that the element has no role.",
            te: 'Card ki scope cheyyadam valla text unique avuthundi, element ki role lekapoyina `getByText` ki parledu.',
          },
        },
      ],
      success: {
        en: "That's the one. On a real project, a `<div>` like this is also worth raising with a developer: it should be a `<button>`.",
        te: 'Ide. Real project lo, ilanti `<div>` gurinchi developer ki cheppadam kuda viluvaine: adi `<button>` ga undali.',
      },
    },
  },
  {
    id: 'ticked',
    title: { en: 'The ticked checkbox', te: 'Tick chesina checkbox' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'orders',
      target: ['tick-1043'],
      use: 'act',
      decision: 'Use the checked state, rather than any text, to pick out one element.',
      prompt: {
        en: "One order's checkbox is already ticked. Imagine you don't know which order it is: find the ticked checkbox.",
        te: 'Oka order checkbox already tick ayyi undi. Adi ye order o neeku teliyadu anuko: tick ayina checkbox ni kanukko.',
      },
      hints: [
        {
          en: 'What is different about that checkbox compared with the others? Not its label.',
          te: 'Migatha vaatitho poliste aa checkbox lo emi veru? Daani label kaadu.',
        },
        {
          en: "`getByRole('checkbox')` takes a `checked` option. `true` keeps only ticked boxes.",
          te: "`getByRole('checkbox')` ki `checked` option undi. `true` tick ayina boxes ni maatrame unchutundi.",
        },
        {
          code: "page.getByRole('checkbox', { checked: true })",
          why: {
            en: "`checked: true` matches by state, so it finds whichever box is ticked right now, whatever its label says.",
            te: '`checked: true` state batti match chesthundi, anduke label emi unna, ippudu tick ayi unna box ni kanukkuntundi.',
          },
        },
      ],
      success: {
        en: 'The ticked one. Roles carry state too: checked, disabled, level.',
        te: 'Tick ayinadi. Roles state ni kuda carry chesthayi: checked, disabled, level.',
      },
    },
  },
  {
    id: 'cancel-1042',
    title: { en: 'Cancel order #1042', te: 'Order #1042 ni cancel' },
    do: {
      kind: 'do',
      task: 'locate',
      page: 'orders',
      target: ['cancel-1042'],
      use: 'act',
      decision: 'Scope to the right table row first, then find the button inside that row.',
      prompt: {
        en: 'In the orders table, find the **Cancel** button for order **#1042**.',
        te: 'Orders table lo order **#1042** ki unna **Cancel** button ni kanukko.',
      },
      hints: [
        {
          en: 'There is a Cancel button on every row. Which row do you want, and how would you pick that row first?',
          te: 'Prathi row lo Cancel button undi. Neeku ye row kaavali, aa row ni mundu ela pattukuntav?',
        },
        {
          en: "A table row has the role `'row'`, and its name is made of the text in its cells. Find the row, then the button inside it.",
          te: "Table row ki role `'row'`, daani name daani cells lo unna text tho tayaru avuthundi. Row ni pattuko, tarvatha daani lopala button.",
        },
        {
          code: "page.getByRole('row', { name: '#1042' }).getByRole('button', { name: 'Cancel' })",
          why: {
            en: 'The first part picks one row; the second looks only inside it. Each row has exactly one Cancel button, so the result is unique.',
            te: 'Modati part okka row ni pattukuntundi; rendodi daani lopale chusthundi. Prathi row lo okate Cancel button, anduke result unique.',
          },
        },
      ],
      success: {
        en: "Order #1042's Cancel button and nothing else. In Playwright, tables are usually tested this way round: pick the row, then find inside it.",
        te: '#1042 Cancel button maatrame. Playwright lo tables ni sadharanamga ilaa test chestharu: mundu row, tarvatha daani lopala.',
      },
    },
  },
];

/**
 * More locators that must pass each challenge. They prove, in the content
 * checker and the parity test, that the gym accepts different ways of
 * writing a working locator.
 */
export const alsoWorks: Record<string, string[]> = {
  'sign-in': [
    "page.getByText('Sign in', { exact: true })",
    "page.getByTestId('login-submit')",
    "page.locator('button[type=submit]')",
  ],
  email: ["page.getByRole('textbox', { name: 'Email' })", "page.getByPlaceholder('you@company.com')", "page.locator('#email')"],
  'remember-me': ["page.getByLabel('Remember me')", "page.getByRole('checkbox')"],
  'forgot-password': ["page.getByText('Forgot password')", "page.locator('.link')"],
  search: [
    "page.getByRole('searchbox')",
    "page.getByRole('searchbox', { name: 'Search products' })",
    "page.locator('input[type=search]')",
  ],
  cart: ["page.getByLabel('Cart')", "page.getByTitle('View cart')", "page.getByTestId('cart-link')"],
  'product-names': ["page.locator('h2')", "page.getByTestId('product-card').getByRole('heading')"],
  'add-headphones': [
    "page.getByRole('listitem').filter({ hasText: 'Wireless Headphones' }).getByRole('button', { name: 'Add to cart' })",
    "page.getByRole('button', { name: 'Add to cart' }).first()",
  ],
  'add-cable': [
    "page.getByRole('listitem').filter({ hasText: 'USB-C' }).getByText('Add to cart')",
    "page.getByText('Add to cart').last()",
  ],
  ticked: ["page.locator('input:checked')", "page.getByLabel('Select order #1043')"],
  'cancel-1042': [
    "page.getByRole('row').filter({ hasText: '#1042' }).getByRole('button', { name: 'Cancel' })",
    "page.getByRole('row').filter({ hasText: 'Ravi Kumar' }).getByRole('button', { name: 'Cancel' })",
  ],
};

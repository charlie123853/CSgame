// Storage Shop (spec 1.1 and 1.2): run a storage shop for a day. Eight customers each need
// secondary storage, a piece of primary storage explained, or a capacity worked out.
const $ = id => document.getElementById(id);

const GAME = "storage";
const PER_DAY = 8;
const MAX_REP = 5;
const REP_BONUS = 20;                                   // £ per star left at closing time
const TIME = { secondary: 30, primary: 25, capacity: 45 }; // seconds of patience
const SALE = { secondary: 80, primary: 80, capacity: 100 };
const OK_SALE = 25;                                     // an "it'll do" sale
const MAX_TIP = 30;                                     // speed tip for an instant answer
const STREAK_STEP = 15, STREAK_CAP = 60;
const TYCOON = 1000;                                    // storage-tycoon badge
const RECENT_KEY = "csgame-storage-recent";
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const money = n => "£" + fmtNum(n);

// ---------------------------------------------------------------------------
// Pictograms, drawn in the same style as the site's icons
// ---------------------------------------------------------------------------
const GLYPHS = {
  hdd: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><circle cx="12" cy="10.5" r="5"/><circle cx="12" cy="10.5" r="1"/><path d="m16.5 18.5-3.4-6.6"/>',
  tape: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2.2"/><circle cx="16" cy="11" r="2.2"/><path d="M8 13.2h8M6.5 19l1.5-2.6h8l1.5 2.6"/>',
  disc: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 5.5a6.5 6.5 0 0 1 6.5 6.5"/>',
  ssd: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><rect x="5.5" y="8.5" width="6" height="7" rx="1"/><path d="M14.5 9h4M14.5 12h4M14.5 15h4"/>',
  usb: '<rect x="6.5" y="9" width="11" height="13" rx="2.5"/><path d="M8.5 9V2.5h7V9M10.5 5.2v.6M13.5 5.2v.6"/>',
  sd: '<path d="M6 2.5h9l4.5 4.5v13a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V4A1.5 1.5 0 0 1 6 2.5z"/><path d="M8.5 6v3M11.5 6v3M14.5 7v2"/>',
  ram: '<rect x="2" y="6" width="20" height="10" rx="1.5"/><rect x="5" y="9" width="3.5" height="4" rx=".5"/><rect x="10.25" y="9" width="3.5" height="4" rx=".5"/><rect x="15.5" y="9" width="3.5" height="4" rx=".5"/><path d="M5 16v3M9 16v3M15 16v3M19 16v3"/>',
  rom: '<rect x="5.5" y="5.5" width="13" height="13" rx="1.5"/><path d="M9 2v3.5M15 2v3.5M9 18.5V22M15 18.5V22M2 9h3.5M2 15h3.5M18.5 9H22M18.5 15H22"/><rect x="9.5" y="11.5" width="5" height="4" rx=".8"/><path d="M10.6 11.5v-1.2a1.4 1.4 0 0 1 2.8 0v1.2"/>',
  cache: '<rect x="5.5" y="5.5" width="13" height="13" rx="1.5"/><path d="M9 2v3.5M15 2v3.5M9 18.5V22M15 18.5V22M2 9h3.5M2 15h3.5M18.5 9H22M18.5 15H22"/><path d="M12.6 8.5 10.2 12.3h3.6l-2.4 3.8"/>',
  vm: '<rect x="2.5" y="3" width="19" height="6" rx="1.2"/><path d="M6 6h.01M9.5 6h.01M13 6h.01"/><rect x="2.5" y="15" width="19" height="6" rx="1.2"/><circle cx="17.5" cy="18" r="1"/><path d="M8 10.5v3.5M6.5 12.5 8 14l1.5-1.5M16 14v-3.5M14.5 12l1.5-1.5 1.5 1.5"/>',
  magnet: '<path d="M5 3h4v8a3 3 0 0 0 6 0V3h4v8a7 7 0 0 1-14 0z"/><path d="M5 7h4M15 7h4"/>',
  calc: '<rect x="4.5" y="2.5" width="15" height="19" rx="2"/><path d="M8 6.5h8M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cross: '<path d="M18 6 6 18M6 6l12 12"/>',
  minus: '<path d="M5 12h14"/>',
  exit: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H14"/><path d="M10 12h11M18 9l3 3-3 3"/>',
};
function glyph(name, size = 24) {
  if (!GLYPHS[name]) return icon(name, size);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[name]}</svg>`;
}

// ---------------------------------------------------------------------------
// Stock
// ---------------------------------------------------------------------------
const TECH = {
  magnetic: { name: "Magnetic", glyph: "magnet", sub: "Hard disk, tape" },
  optical: { name: "Optical", glyph: "disc", sub: "CD, DVD, Blu-ray" },
  solid: { name: "Solid state", glyph: "ssd", sub: "SSD, USB, SD card" },
};
const DEVICES = {
  hdd: { name: "Hard disk drive (HDD)", short: "a hard disk drive", tech: "magnetic", glyph: "hdd" },
  tape: { name: "Magnetic tape", short: "magnetic tape", tech: "magnetic", glyph: "tape" },
  cd: { name: "CD", short: "a CD", tech: "optical", glyph: "disc" },
  dvd: { name: "DVD", short: "a DVD", tech: "optical", glyph: "disc" },
  bluray: { name: "Blu-ray disc", short: "a Blu-ray disc", tech: "optical", glyph: "disc" },
  ssd: { name: "Solid state drive (SSD)", short: "a solid state drive", tech: "solid", glyph: "ssd" },
  usb: { name: "USB flash drive", short: "a USB flash drive", tech: "solid", glyph: "usb" },
  sd: { name: "SD card", short: "an SD card", tech: "solid", glyph: "sd" },
};
const MEMORY = {
  ram: { name: "RAM", sub: "Random access memory", glyph: "ram" },
  rom: { name: "ROM", sub: "Read-only memory", glyph: "rom" },
  vm: { name: "Virtual memory", sub: "", glyph: "vm" },
  cache: { name: "Cache", sub: "", glyph: "cache" },
};

// ---------------------------------------------------------------------------
// Customers. Secondary storage: best (one or more devices), ok (works, but not the best fit,
// with the reason), bad (clearly wrong for this customer). tech: true asks for the type only.
// ---------------------------------------------------------------------------
const SECONDARY = [
  { id: "s01", name: "Maya", role: "Wildlife photographer", need: "I'm hiking for a week in the rain. My camera needs storage that won't mind knocks or damp.",
    best: "sd", ok: { usb: "Solid state is the right idea, but cameras take SD cards, not USB drives." }, bad: ["hdd", "dvd", "cd", "tape"],
    why: "An SD card is solid state: no moving parts, so it copes with knocks and damp, and it's tiny and light. A hard disk's moving parts could be damaged on the trail." },
  { id: "s02", name: "Dev", role: "Shopping centre security", need: "We need to keep years of CCTV footage as cheaply as possible. We hardly ever watch it back.",
    best: ["hdd", "tape"], bad: ["ssd", "usb", "sd", "dvd"],
    why: "Magnetic storage has a huge capacity and the lowest cost per gigabyte – ideal for years of footage. Speed hardly matters if you rarely watch it back, and solid state would cost far more." },
  { id: "s03", name: "Ella", role: "Independent film-maker", need: "We're selling our new HD film in shops. Customers want a cheap disc that plays on their TV.",
    best: "bluray", ok: { dvd: "A DVD holds only 4.7 GB – fine for standard definition, but an HD film needs a Blu-ray." }, bad: ["usb", "ssd", "hdd", "tape"],
    why: "Optical discs are cheap to mass-produce and light to post, and a Blu-ray holds 25 GB (50 GB dual layer) – enough for an HD film." },
  { id: "s04", name: "Josh", role: "Sixth-form student", need: "I want a laptop that starts up in seconds and opens apps instantly.",
    best: "ssd", bad: ["hdd", "tape", "dvd", "sd"],
    why: "An SSD has no moving parts, so it reads data far faster than a spinning hard disk – the laptop boots and loads apps much more quickly." },
  { id: "s05", name: "Kai", role: "PC gamer", need: "My desktop needs 4 TB for my games library, but I'm on a tight budget. It never leaves my desk.",
    best: "hdd", ok: { ssd: "An SSD would load games faster, but 4 TB of solid state costs far more – and the budget is tight." }, bad: ["tape", "bluray", "sd", "usb"],
    why: "A hard disk drive gives a large capacity at a low cost per gigabyte. Its moving parts aren't a worry because the PC never moves." },
  { id: "s06", name: "Grace", role: "Bank IT manager", need: "Every night we back up all our data and keep the copies off site for years. Cost per gigabyte matters most.",
    best: "tape", ok: { hdd: "Hard disks would work, but tape is cheaper per gigabyte for huge backups that are rarely read." }, bad: ["sd", "cd", "usb", "dvd"],
    why: "Magnetic tape has a huge capacity and the lowest cost per gigabyte, and tapes last for years in storage. Slow, in-order (sequential) access doesn't matter for a backup you rarely need." },
  { id: "s07", name: "Amir", role: "Year 10 student", need: "I carry my coursework between home and school every day. It has to fit in my pocket and plug into any computer.",
    best: "usb", ok: { sd: "Solid state and tiny, but many school computers don't have an SD card slot." }, bad: ["hdd", "tape", "dvd", "bluray"],
    why: "A USB flash drive is solid state, small enough for a pocket, tough enough to be dropped and plugs into almost any computer's USB port." },
  { id: "s08", name: "Ruby", role: "Singer in a band", need: "We want to sell our 12-song album at gigs. Each copy has to be cheap to make.",
    best: "cd", ok: { usb: "It would work, but a USB drive costs much more per copy than a CD." }, bad: ["hdd", "ssd", "tape"],
    why: "A CD is optical: very cheap to mass-produce, light and easy to sell. An album fits comfortably in its 700 MB." },
  { id: "s09", name: "Liam", role: "Smartphone owner", need: "My phone keeps running out of space for photos and videos. It has a memory card slot.",
    best: "sd", bad: ["hdd", "dvd", "tape", "cd"],
    why: "A (micro) SD card is solid state and tiny, so it slots straight into the phone and adds gigabytes of space with no moving parts to break." },
  { id: "s10", name: "Zara", role: "Mountain biker", need: "My helmet camera gets shaken about on rough trails all day. What should it record to?",
    best: "sd", bad: ["hdd", "dvd", "tape", "bluray"],
    why: "Solid state storage has no moving parts, so vibration and bumps won't damage it – and an SD card is small and light enough for a helmet camera. A spinning hard disk could fail." },
  { id: "s11", name: "Noah", role: "Video editor", need: "I edit huge 4K video files and need them to open instantly. Money isn't a problem.",
    best: "ssd", ok: { hdd: "A hard disk is cheaper per gigabyte, but much slower to read large files – and money isn't the issue here." }, bad: ["tape", "dvd", "cd"],
    why: "SSDs have the fastest access speeds because they have no moving parts, so huge files open quickly. They cost more per gigabyte, but the budget allows it." },
  { id: "s12", name: "Owen", role: "Games publisher", need: "We're selling our 20 GB game on a disc in a box. It has to be cheap to make in bulk.",
    best: "bluray", bad: ["dvd", "cd", "tape", "hdd"],
    why: "A Blu-ray holds 25 GB (50 GB dual layer), so a 20 GB game fits, and optical discs are cheap to mass-produce. A DVD holds only 4.7 GB." },
  { id: "s13", name: "Sofia", role: "Wedding photographer", need: "I give every couple their 3 GB of photos on a keepsake disc. Which disc is the cheapest one that holds them?",
    best: "dvd", ok: { bluray: "A Blu-ray would hold them, but it costs more and needs a Blu-ray player – a 4.7 GB DVD is enough." }, bad: ["cd", "hdd", "tape"], noTech: true,
    why: "A DVD holds 4.7 GB, so 3 GB of photos fits on one cheap disc. A CD holds only 700 MB." },
  { id: "s14", name: "Priya", role: "Tablet designer", need: "Our new tablet is only 6 mm thick. Its storage must be tiny, silent and use very little power.",
    tech: true, best: "solid",
    why: "Solid state storage has no moving parts, so it can be made tiny and thin, is silent and uses little power. A hard disk is too bulky and power-hungry, and an optical drive won't fit." },
  { id: "s15", name: "Harriet", role: "National archive manager", need: "We must keep 5 PB of old records for decades. They're rarely read, so the cheapest storage per gigabyte wins.",
    best: "tape", ok: { hdd: "Hard disks work, but for petabytes of rarely used data tape is cheaper per gigabyte and lasts longer on a shelf." }, bad: ["ssd", "bluray", "usb"],
    why: "Magnetic tape stores huge amounts very cheaply and lasts for decades. Its slow, sequential access is fine for records that are rarely read." },
  { id: "s16", name: "Tom", role: "Geologist", need: "My laptop gets thrown in a truck and dropped in the desert. Its storage has to survive.",
    best: "ssd", bad: ["hdd", "tape", "dvd", "cd"],
    why: "An SSD has no moving parts, so it survives drops and vibration far better than a hard disk, whose spinning platters and read/write head can be damaged." },
  { id: "s17", name: "Leah", role: "Magazine editor", need: "We give away a 500 MB bonus disc with 50,000 magazines. It must cost pennies.",
    best: "cd", ok: { dvd: "A DVD works and is cheap too, but 500 MB fits on a CD, the cheapest disc to press." }, bad: ["usb", "sd", "ssd"],
    why: "CDs are optical, hold 700 MB and are the cheapest to mass-produce – perfect for giving away. USB drives or SD cards would cost far more per copy." },
  { id: "s18", name: "Mr Patel", role: "Accountant", need: "My office PC needs 2 TB for years of spreadsheets and scans. Speed isn't important, but cost is.",
    best: "hdd", ok: { ssd: "It would be faster, but 2 TB of solid state costs more – and speed isn't important here." }, bad: ["tape", "dvd", "sd", "usb"],
    why: "A hard disk drive gives plenty of capacity at a low cost per gigabyte – the right choice when cost matters more than speed." },
  { id: "s19", name: "Chloe", role: "Delivery driver", need: "I want a dashcam that records every journey. It sits on a bumpy, hot dashboard all day.",
    best: "sd", bad: ["hdd", "dvd", "tape", "cd"],
    why: "Dashcams record to SD cards: solid state, tiny and with no moving parts, so bumps and vibration won't damage them." },
  { id: "s20", name: "Dr Okafor", role: "Satellite engineer", need: "Our satellite's storage has to survive the violent shaking of a rocket launch.",
    tech: true, best: "solid",
    why: "Solid state storage has no moving parts, so the shaking of launch can't crash a read/write head or damage spinning platters, as it could in a hard disk." },
  { id: "s21", name: "The Browns", role: "Family", need: "We want to back up 500 GB of home videos onto one drive that lives in a cupboard. Cheap is best.",
    best: "hdd", ok: { ssd: "It would work, but solid state costs more per gigabyte – and this drive just sits in a cupboard." }, bad: ["dvd", "cd", "sd"],
    why: "An external hard disk holds 500 GB easily at a low cost per gigabyte. You'd need over 100 DVDs (4.7 GB each) to do the same." },
  { id: "s22", name: "Ben", role: "Music producer", need: "I'm building a silent PC for my recording studio. Any noise from moving parts ruins a recording.",
    best: "ssd", bad: ["hdd", "tape", "dvd", "bluray"],
    why: "An SSD has no moving parts, so it makes no noise at all. A hard disk's spinning platters and moving head can be heard on a recording." },
  { id: "s23", name: "Jess", role: "Grandchild", need: "My nan wants to watch our holiday video on her TV. She only has an old DVD player with no USB port.",
    best: "dvd", bad: ["bluray", "usb", "hdd", "sd"],
    why: "Her player can read DVDs but not Blu-rays, and it has no USB port or card slot – so put the video on a DVD." },
  { id: "s24", name: "Ollie", role: "Media student", need: "I need to pass an 8 GB video project to a classmate today. They'll give the drive back and I'll reuse it.",
    best: "usb", ok: { sd: "Small and solid state, but their computer may not have a card slot – a USB drive plugs into almost anything." }, bad: ["cd", "dvd", "tape"],
    why: "A USB flash drive is portable, rewritable and plugs into almost any computer. An 8 GB file won't fit on a CD (700 MB) or a DVD (4.7 GB)." },
  { id: "s25", name: "Mrs Evans", role: "Retired teacher", need: "My old laptop takes three minutes to start. Which storage upgrade would make the biggest difference?",
    best: "ssd", bad: ["hdd", "usb", "bluray", "tape"],
    why: "Swapping the hard disk for an SSD makes the biggest difference: with no moving parts it reads data many times faster, so start-up and loading are much quicker." },
  { id: "s26", name: "Ava", role: "Games console designer", need: "Our next console has to load huge game worlds in a couple of seconds.",
    best: "ssd", bad: ["hdd", "bluray", "tape", "dvd"],
    why: "SSDs have very fast access speeds – there's no spinning disk to wait for – so games load far quicker than from a hard disk or a Blu-ray." },
  { id: "s27", name: "Captain Reid", role: "Airline safety officer", need: "Our flight recorders must keep their data safe even after a violent impact.",
    tech: true, best: "solid",
    why: "Modern flight recorders use solid state memory: with no moving parts, it survives huge impacts far better than a hard disk would." },
  { id: "s28", name: "Mo", role: "Hospital technician", need: "Our computer sits right next to the powerful magnets of an MRI scanner. What storage should it use?",
    tech: true, best: "solid", ok: { optical: "Discs aren't affected by magnets either, but they hold little and are slow – solid state suits a working computer better." },
    why: "Strong magnetic fields can corrupt data on magnetic storage such as hard disks. Solid state storage isn't affected, and it's fast and robust." },
  { id: "s29", name: "Lily", role: "Library manager", need: "We lend out audiobooks. Each copy must be cheap, light and play in an ordinary player.",
    tech: true, best: "optical",
    why: "Optical discs such as CDs are cheap to make, light, and play in ordinary players – ideal for lending. Solid state costs more per copy, and magnetic drives are bulky." },
  { id: "s30", name: "Mr Hughes", role: "School network manager", need: "Our file server needs 40 TB of storage for everyone's work, at the lowest possible cost.",
    tech: true, best: "magnetic", ok: { solid: "Solid state would be faster, but 40 TB of it costs far more." },
    why: "Magnetic hard disks give huge capacity at the lowest cost per gigabyte – the sensible choice for 40 TB on a budget." },
  { id: "s31", name: "Kofi", role: "Science teacher", need: "I plug my lesson slides into a different classroom computer each day. The drive rattles around in my bag.",
    best: "usb", ok: { sd: "Tough and small, but many classroom computers don't have an SD card slot." }, bad: ["hdd", "dvd", "tape", "cd"],
    why: "A USB flash drive is solid state, so being knocked about in a bag won't harm it, and it plugs into any USB port." },
  { id: "s32", name: "Hana", role: "Exchange student", need: "I'm giving a friend a 30 GB folder of photos. Their laptop has USB ports, but no disc drive or card reader.",
    best: "usb", bad: ["dvd", "bluray", "sd", "cd"],
    why: "A USB flash drive plugs straight into the laptop's USB port. With no disc drive or card reader, discs and SD cards are no use – and 30 GB is too big for a DVD anyway." },
  { id: "s33", name: "Joe", role: "Classic car owner", need: "My old car stereo has a disc slot but no USB port. I want 15 songs for a road trip.",
    best: "cd", bad: ["dvd", "bluray", "usb", "sd"],
    why: "Old car stereos play CDs, and 15 songs fit easily in 700 MB. Most can't read DVDs or Blu-rays, and with no USB port a flash drive is no use." },
  { id: "s34", name: "Elif", role: "Online shop owner", need: "My shop's database server gets thousands of searches a second and must respond instantly.",
    best: "ssd", ok: { hdd: "A hard disk is cheaper per gigabyte, but too slow for thousands of requests a second." }, bad: ["tape", "bluray", "cd"],
    why: "SSDs have the fastest access times, so the server can find data for thousands of searches a second. Tape and optical discs are far too slow." },
  { id: "s35", name: "Mia", role: "Exams officer", need: "We're posting a 2 GB revision program to 3,000 schools. It must be cheap to copy and impossible to wipe by accident.",
    best: "dvd", ok: { bluray: "It fits, but a Blu-ray costs more and many school computers have no Blu-ray drive.", usb: "It works, but a USB drive costs far more per copy and can be wiped." }, bad: ["cd", "hdd", "tape"],
    why: "A DVD holds 4.7 GB, so 2 GB fits; it's cheap to mass-produce, and a pressed (read-only) disc can't be wiped by accident. A CD holds only 700 MB." },
  { id: "s36", name: "Sam", role: "Student on a budget", need: "I want to back up my laptop's 1 TB of files every week, as cheaply as possible.",
    best: "hdd", ok: { ssd: "It would be faster, but a 1 TB SSD costs more – a hard disk fits the budget." }, bad: ["dvd", "cd", "sd"],
    why: "An external hard disk offers lots of capacity cheaply, so a 1 TB backup fits the budget. Backing up 1 TB to DVDs would take over 200 discs." },
];

const PRIMARY = [
  { id: "p01", name: "Ana", role: "First-time PC builder", need: "When I press the power button, where are the instructions that start my computer up?", best: "rom",
    why: "ROM is non-volatile, so the boot-up instructions (the BIOS) stay there with the power off. It's read-only, so they can't be wiped by accident." },
  { id: "p02", name: "Jamal", role: "Streamer", need: "When I stream, game and chat at once, my PC slows down and the drive works flat out. What is it using?", best: "vm",
    why: "RAM is full, so the computer is using virtual memory – part of secondary storage acting as extra RAM. Secondary storage is much slower than RAM, so everything slows down." },
  { id: "p03", name: "Nia", role: "Graphic designer", need: "My computer keeps falling back on virtual memory and grinding to a halt. Which memory should I add more of?", best: "ram",
    why: "More RAM means more programs and data fit in main memory at once, so the computer needs slow virtual memory less often." },
  { id: "p04", name: "Ethan", role: "Year 11 student", need: "There was a power cut and I lost the essay I hadn't saved. Which memory was it being held in?", best: "ram",
    why: "Unsaved work is held in RAM, which is volatile – it loses its contents when the power goes off. Saving copies the work to secondary storage." },
  { id: "p05", name: "Ms Clarke", role: "IT technician", need: "Which memory holds the operating system, programs and data that are in use right now?", best: "ram",
    why: "RAM is main memory: it holds the operating system, programs and data currently in use, so the CPU can get to them quickly." },
  { id: "p06", name: "Leo", role: "Appliance engineer", need: "Our microwave's control program never changes and must survive being unplugged. Where should it be stored?", best: "rom",
    why: "ROM is non-volatile and read-only, so the program survives being unplugged and can't be changed by accident. Embedded systems often keep their program in ROM." },
  { id: "p07", name: "Rosa", role: "Buying a new CPU", need: "Two processors are the same except one has more of the small, very fast memory inside the CPU. What is that memory?", best: "cache",
    why: "Cache is very fast memory in the CPU that holds frequently used data and instructions. More cache means fewer slower trips to RAM, so performance improves." },
  { id: "p08", name: "Theo", role: "Curious customer", need: "Which memory can the computer read from, but not normally write to?", best: "rom",
    why: "ROM is read-only memory: its contents are set when it's made, so the computer can read them but not change them." },
  { id: "p09", name: "Chen", role: "Laptop owner", need: "My RAM is full, so the computer has started using part of my SSD as if it were memory. What's that called?", best: "vm",
    why: "That's virtual memory: when RAM is full, data that isn't needed right now is moved to secondary storage to free up RAM. It works, but it's slower than real RAM." },
  { id: "p10", name: "Fatima", role: "Speed fan", need: "Which of these can the CPU get data from fastest?", best: "cache",
    why: "Cache is the fastest because it's inside (or right next to) the CPU. RAM is slower, and virtual memory – on secondary storage – is slowest of all." },
  { id: "p11", name: "Sara", role: "Phone buyer", need: "This phone has 12 GB of the memory that holds the apps you're using right now. What type of memory is that?", best: "ram",
    why: "RAM holds the apps and data in use. More RAM lets more apps stay open at once without slowing down." },
  { id: "p12", name: "Ivy", role: "Tech reviewer", need: "Which memory sits between the CPU and RAM, keeping copies of data the CPU uses again and again?", best: "cache",
    why: "Cache sits between the CPU and RAM, holding frequently used data and instructions. It's faster than RAM but much smaller." },
  { id: "p13", name: "Marcus", role: "Coding club member", need: "When I double-click a program, it's copied off my SSD into memory so the CPU can run it. Which memory?", best: "ram",
    why: "Programs are loaded from secondary storage into RAM when you open them. The CPU fetches instructions and data from RAM, which is much faster than the SSD." },
  { id: "p14", name: "Bella", role: "Games programmer", need: "My game runs the same loop of instructions millions of times. Where does the CPU keep copies so it needn't fetch them from RAM each time?", best: "cache",
    why: "Cache keeps copies of frequently used instructions and data inside the CPU. Fetching from cache is much faster than going out to RAM every time." },
  { id: "p15", name: "Mr Novak", role: "Office manager", need: "Our old PCs have only 4 GB of RAM. Without buying more, what lets them keep extra programs open – if slowly?", best: "vm",
    why: "Virtual memory uses part of secondary storage as extra RAM, so more programs can stay open. Moving data to and from secondary storage is slow, so performance drops." },
  { id: "p16", name: "Keisha", role: "Smart thermostat maker", need: "Our thermostat's start-up program must be ready the moment it's switched on and never be changed by accident. Where should it go?", best: "rom",
    why: "ROM is non-volatile, so the start-up program is there as soon as the power comes on, and it's read-only, so it can't be overwritten by accident." },
  { id: "p17", name: "Dan", role: "Night-shift IT support", need: "Which of these is non-volatile but still counts as primary storage?", best: "rom",
    why: "ROM is primary storage that keeps its contents without power – that's how the boot-up instructions survive being switched off. RAM and cache are volatile, and virtual memory lives on secondary storage." },
  { id: "p18", name: "Lucy", role: "Photo editor", need: "When I open lots of big photos, my laptop's drive starts working hard and everything lags. What's the computer using?", best: "vm",
    why: "RAM has filled up, so the computer is using virtual memory: data is swapped out to secondary storage and back. Secondary storage is far slower than RAM, which causes the lag." },
];

// ---------------------------------------------------------------------------
// Capacity customers: each template makes a fresh calculation with J277 units (1,000s).
// ---------------------------------------------------------------------------
const NAMES = ["Aisha", "Callum", "Daisy", "Erin", "Felix", "Georgia", "Harvey", "Imran", "Jade", "Kieran", "Lola", "Mason",
  "Nadia", "Oscar", "Poppy", "Reece", "Sana", "Tyler", "Uma", "Vikram", "Willow", "Yusuf", "Zoe", "Freddie"];
const n0 = v => fmtNum(v);
const CAPS = [16, 32, 64, 128, 256, 500, 1000, 2000, 4000]; // GB
const capLabel = gb => gb >= 1000 ? `${n0(gb / 1000)} TB` : `${n0(gb)} GB`;
const unitWord = (u, v) => (v === 1 ? u[0] : u[1]);

const CAPACITY = [
  { id: "c01", group: "fit", make() {
    const s = pick([2, 4, 5, 8, 10, 20, 25, 50]), t = pick([1, 2, 4]), gb = t * 1000, ans = gb / s;
    return { role: "Film collector", need: `Each of my films is ${s} GB. How many will fit on a ${t} TB hard drive?`, answer: ans, unit: ["film", "films"], whole: true,
      slips: [ans / 10, gb * s, ans * 10], why: `1 TB = 1,000 GB, so ${t} TB = ${n0(gb)} GB. Then ${n0(gb)} ÷ ${s} = ${n0(ans)} films.` };
  } },
  { id: "c02", group: "fit", make() {
    const p = pick([2, 4, 5, 8]), c = pick([8, 16, 32, 64]), mb = c * 1000, ans = mb / p;
    return { role: "Photographer", need: `My camera takes ${p} MB photos. How many will fit on a ${c} GB SD card?`, answer: ans, unit: ["photo", "photos"], whole: true,
      slips: [c / p, c * p, ans * 10], why: `1 GB = 1,000 MB, so ${c} GB = ${n0(mb)} MB. Then ${n0(mb)} ÷ ${p} = ${n0(ans)} photos.` };
  } },
  { id: "c03", group: "fit", make() {
    const s = pick([4, 5, 8]), c = pick([2, 4, 8, 16]), mb = c * 1000, ans = mb / s;
    return { role: "Music fan", need: `Each song in my collection is ${s} MB. How many songs fit on a ${c} GB USB flash drive?`, answer: ans, unit: ["song", "songs"], whole: true,
      slips: [c / s, ans * 10, ans / 10], why: `${c} GB = ${n0(mb)} MB. Then ${n0(mb)} ÷ ${s} = ${n0(ans)} songs.` };
  } },
  { id: "c04", group: "fit", make() {
    const m = pick([100, 125, 200, 250, 400, 500]), c = pick([8, 16, 32, 64]), mb = c * 1000, ans = mb / m;
    return { role: "Drone pilot", need: `My drone records ${m} MB of video every minute. How many minutes fit on a ${c} GB card?`, answer: ans, unit: ["minute", "minutes"], whole: true,
      slips: [ans * 10, ans / 10, ans * 60], why: `${c} GB = ${n0(mb)} MB. Then ${n0(mb)} ÷ ${m} = ${n0(ans)} minutes.` };
  } },
  { id: "c05", group: "fit", make() {
    const k = pick([100, 200, 250, 500]), m = pick([2, 5, 10, 20]), kb = m * 1000, ans = kb / k;
    return { role: "Sixth-form student", need: `My school email lets me attach up to ${m} MB. Each scanned page is ${k} KB. How many pages can I attach?`, answer: ans, unit: ["page", "pages"], whole: true,
      slips: [ans * 10, ans / 2, ans * 1000], why: `1 MB = 1,000 KB, so ${m} MB = ${n0(kb)} KB. Then ${n0(kb)} ÷ ${k} = ${n0(ans)} pages.` };
  } },
  { id: "c06", group: "smallest", make() {
    // Games measured in GB, needing a drive of 256 GB to 2 TB.
    for (let tries = 0; tries < 400; tries++) {
      const i = randInt(4, 6), g = pick([10, 20, 25, 40, 50, 80, 100]), n = pick([4, 5, 6, 8, 10, 12, 15, 16, 20, 24, 25, 30, 40]);
      const total = n * g;
      if (total > CAPS[i - 1] && total <= CAPS[i]) {
        return { role: "Gamer", need: `I want to install ${n} games of ${g} GB each. Which is the smallest drive that will hold them all?`,
          drive: { caps: CAPS.slice(i - 1, i + 3), best: CAPS[i], glyph: "ssd", sub: "SSD" },
          why: `${n} × ${g} GB = ${n0(total)} GB${total >= 1000 ? ` (${n0(total / 1000)} TB)` : ""}. The ${capLabel(CAPS[i])} drive is the smallest that's big enough – ${capLabel(CAPS[i - 1])} is too small.` };
      }
    }
    return null;
  } },
  { id: "c07", group: "smallest", make() {
    // Photos measured in MB, needing an SD card of 32 GB to 256 GB.
    for (let tries = 0; tries < 400; tries++) {
      const i = randInt(1, 4), p = pick([4, 5, 8, 10, 20]), n = pick([1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000, 10000]);
      const mb = n * p, gb = mb / 1000;
      if (gb > CAPS[i - 1] && gb <= CAPS[i]) {
        return { role: "Travel photographer", need: `I'll take about ${n0(n)} photos of ${p} MB each on my trip. Which is the smallest SD card that will hold them all?`,
          drive: { caps: CAPS.slice(i - 1, i + 3), best: CAPS[i], glyph: "sd", sub: "SD card" },
          why: `${n0(n)} × ${p} MB = ${n0(mb)} MB = ${n0(gb)} GB. The ${capLabel(CAPS[i])} card is the smallest that's big enough – ${capLabel(CAPS[i - 1])} is too small.` };
      }
    }
    return null;
  } },
  { id: "c08", group: "bits", make() {
    const b = pick([20, 25, 40, 50, 60, 75, 80, 100, 120, 125, 150]), ans = b * 8;
    return { role: "Electronics student", need: `A text message uses ${b} bytes. How many bits is that?`, answer: ans, unit: ["bit", "bits"], whole: true,
      slips: [b / 8, b * 4, b * 2], why: `1 byte = 8 bits, so ${b} × 8 = ${n0(ans)} bits.` };
  } },
  { id: "c09", group: "bits", make() {
    const n = pick([64, 128, 256, 512, 1024, 2048]), ans = n / 8;
    return { role: "Security researcher", need: `My encryption key is ${n0(n)} bits long. How many bytes is that?`, answer: ans, unit: ["byte", "bytes"], whole: true,
      slips: [n * 8, n / 4, n / 2], why: `8 bits = 1 byte, so ${n0(n)} ÷ 8 = ${n0(ans)} bytes.` };
  } },
  { id: "c10", group: "bits", make() {
    const b = pick([3, 4, 6, 8, 12, 16, 25, 32, 50]), ans = b * 2;
    return { role: "Robotics club member", need: `How many nibbles are there in ${b} bytes?`, answer: ans, unit: ["nibble", "nibbles"], whole: true,
      slips: [b * 4, b * 8, b / 2], why: `A nibble is 4 bits and a byte is 8 bits, so every byte is 2 nibbles: ${b} × 2 = ${ans} nibbles.` };
  } },
  { id: "c11", group: "bits", make() {
    const n = pick([16, 24, 32, 48, 64, 96]), ans = n / 4;
    return { role: "Weather station builder", need: `My sensor sends each reading as ${n} bits. How many nibbles is that?`, answer: ans, unit: ["nibble", "nibbles"], whole: true,
      slips: [n / 8, n * 4, n / 2], why: `1 nibble = 4 bits, so ${n} ÷ 4 = ${ans} nibbles.` };
  } },
  { id: "c12", group: "convert", make() {
    const x = pick([0.8, 1.5, 2, 2.5, 3.2, 4, 6.5]), ans = Math.round(x * 1000);
    return { role: "Console owner", need: `My game update is ${n0(x)} GB. How many MB is that?`, answer: ans, unit: ["MB", "MB"],
      slips: [x * 100, x / 1000, x * 10000], why: `Going down a unit, multiply by 1,000: ${n0(x)} × 1,000 = ${n0(ans)} MB.` };
  } },
  { id: "c13", group: "convert", make() {
    const x = pick([750, 1800, 2500, 4200, 12000]), ans = x / 1000;
    return { role: "Blogger", need: `My image file is ${n0(x)} KB. How many MB is that?`, answer: ans, unit: ["MB", "MB"],
      slips: [x * 1000, x / 100, x / 10], why: `Going up a unit, divide by 1,000: ${n0(x)} ÷ 1,000 = ${n0(ans)} MB.` };
  } },
  { id: "c14", group: "convert", make() {
    const x = pick([0.5, 1.5, 2, 4, 8]), ans = Math.round(x * 1000);
    return { role: "Home office worker", need: `My backup drive holds ${n0(x)} TB. How many GB is that?`, answer: ans, unit: ["GB", "GB"],
      slips: [x * 100, x * 1000000, x / 1000], why: `Going down a unit, multiply by 1,000: ${n0(x)} × 1,000 = ${n0(ans)} GB.` };
  } },
  { id: "c15", group: "convert", make() {
    const n = pick([750, 1500, 2500, 3000, 5000]), ans = n / 1000;
    return { role: "Cloud company engineer", need: `Our servers hold ${n0(n)} TB in total. How many PB is that?`, answer: ans, unit: ["PB", "PB"],
      slips: [n * 1000, n / 100, n / 10], why: `1 PB = 1,000 TB, so ${n0(n)} ÷ 1,000 = ${n0(ans)} PB.` };
  } },
  { id: "c16", group: "total", make() {
    const a = pick([75, 120, 250, 300]), b = pick([15, 40, 60, 125]), c = pick([250, 500, 750, 1500]), ans = a + b + c / 1000;
    return { role: "Laptop buyer", need: `I've got ${a} GB of games, ${b} GB of photos and ${n0(c)} MB of homework. How much is that altogether, in GB?`, answer: ans, unit: ["GB", "GB"],
      slips: [a + b + c, a + b, a + b + c / 100], why: `Convert the MB first: ${n0(c)} MB = ${n0(c / 1000)} GB. Then ${a} + ${b} + ${n0(c / 1000)} = ${n0(ans)} GB.` };
  } },
  { id: "c17", group: "discs", make() {
    const kind = pick([
      { disc: "CD", plural: "CDs", size: 0.7, label: "700 MB", sizes: [1.4, 2, 3, 3.5, 5], role: "Archivist" },
      { disc: "DVD", plural: "DVDs", size: 4.7, label: "4.7 GB", sizes: [10, 15, 20, 30, 40], role: "Wedding videographer" },
      { disc: "Blu-ray", plural: "Blu-rays", size: 25, label: "25 GB", sizes: [60, 110, 180, 240], role: "Film student" },
    ]);
    const x = pick(kind.sizes), exact = Math.round((x / kind.size) * 1000) / 1000, ans = Math.ceil(exact - 1e-9);
    const shown = Number.isInteger(exact) ? `exactly ${exact}` : `about ${n0(Math.round(exact * 10) / 10)}`;
    const working = kind.disc === "CD" ? `${n0(x)} GB = ${n0(x * 1000)} MB. ${n0(x * 1000)} ÷ 700 is ${shown}` : `${n0(x)} ÷ ${kind.size} is ${shown}`;
    return { role: kind.role, need: `I need to copy ${n0(x)} GB onto ${kind.plural} (${kind.label} each). How many ${kind.plural} do I need?`, answer: ans, unit: [kind.disc, kind.plural], whole: true,
      slips: [Math.floor(exact), ans + 1, ans + 2, ans * 10], why: `${working}, so you need ${ans} ${unitWord([kind.disc, kind.plural], ans)}.${Number.isInteger(exact) ? "" : " Always round up – the last bit of data still needs a whole disc."}` };
  } },
  { id: "c18", group: "pb", make() {
    const n = pick([250, 500, 1000, 2000]), t = pick([2, 4, 8, 10, 20]), tb = n * t, ans = tb / 1000;
    return { role: "Data centre manager", need: `Our data centre has ${n0(n)} drives, each holding ${t} TB. How many PB is that altogether?`, answer: ans, unit: ["PB", "PB"],
      slips: [tb, tb / 100, ans * 10], why: `${n0(n)} × ${t} TB = ${n0(tb)} TB. 1 PB = 1,000 TB, so that's ${n0(ans)} PB.` };
  } },
];

// ---------------------------------------------------------------------------
// Turning a scenario into a customer at the counter
// ---------------------------------------------------------------------------
const nice = v => Number.isFinite(v) && v > 0 && v < 1e9 && Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-6;
const numKey = v => Math.round(v * 1000);

function secondaryCustomer(sc, askTech) {
  const base = { id: sc.id, kind: "secondary", name: sc.name, role: sc.role, need: sc.need, why: sc.why, tag: "1.2 Secondary storage" };
  if (sc.tech || askTech) {
    const bestTech = sc.tech ? sc.best : DEVICES[[].concat(sc.best)[0]].tech;
    const ok = {};
    if (sc.tech) Object.assign(ok, sc.ok || {});
    else for (const [id, note] of Object.entries(sc.ok || {})) if (DEVICES[id].tech !== bestTech) ok[DEVICES[id].tech] = note;
    return { ...base, key: "tech:" + bestTech, prompt: "Which type of storage do they need?",
      options: Object.entries(TECH).map(([id, t]) => ({ id, name: t.name, sub: t.sub, glyph: t.glyph,
        verdict: id === bestTech ? "good" : ok[id] ? "ok" : "bad", note: ok[id] || "" })),
      bestLabel: TECH[bestTech].name.toLowerCase() + " storage" };
  }
  const best = [].concat(sc.best);
  const okIds = Object.keys(sc.ok || {});
  const ids = best.slice(0, 2);
  if (okIds.length && Math.random() < 0.6) ids.push(pick(okIds));
  ids.push(...shuffle(sc.bad).slice(0, 4 - ids.length));
  return { ...base, key: best[0], prompt: "What do you recommend?",
    options: shuffle(ids).map(id => ({ id, name: DEVICES[id].name, sub: TECH[DEVICES[id].tech].name, glyph: DEVICES[id].glyph,
      verdict: best.includes(id) ? "good" : sc.ok?.[id] ? "ok" : "bad", note: sc.ok?.[id] || "" })),
    bestLabel: best.map(id => DEVICES[id].short).join(" or ") };
}

function primaryCustomer(sc) {
  return { id: sc.id, kind: "primary", key: sc.best, name: sc.name, role: sc.role, need: sc.need, why: sc.why,
    tag: sc.best === "cache" ? "1.1 Cache" : "1.2 Primary storage", prompt: "Which memory is it?",
    options: shuffle(Object.keys(MEMORY)).map(id => ({ id, name: MEMORY[id].name, sub: MEMORY[id].sub, glyph: MEMORY[id].glyph,
      verdict: id === sc.best ? "good" : "bad", note: "" })),
    bestLabel: MEMORY[sc.best].name };
}

function capacityCustomer(tpl) {
  const q = tpl.make();
  if (!q) return null;
  const base = { id: tpl.id, kind: "capacity", key: tpl.group, name: pick(NAMES), role: q.role, need: q.need, why: q.why, tag: "1.2 Units" };
  if (q.drive) {
    const d = q.drive;
    return { ...base, drive: true, prompt: "Which is the smallest that will fit?",
      options: d.caps.map(gb => ({ id: "g" + gb, name: capLabel(gb), sub: d.sub, glyph: d.glyph,
        verdict: gb === d.best ? "good" : gb > d.best ? "ok" : "bad",
        note: gb > d.best ? "That fits, but it's bigger – and dearer – than they need." : "" })),
      bestLabel: `the ${capLabel(d.best)} ${d.sub}` };
  }
  const values = [q.answer];
  for (const v of [...q.slips, q.answer * 10, q.answer / 10, q.answer * 2, q.answer / 2, q.answer + 1, q.answer * 1000]) {
    if (values.length >= 4) break;
    if (q.whole && !Number.isInteger(v)) continue;
    if (nice(v) && !values.some(x => numKey(x) === numKey(v))) values.push(v);
  }
  return { ...base, prompt: "Work it out – no calculator needed.", numeric: true,
    options: shuffle(values).map(v => ({ id: "n" + numKey(v), name: n0(v), sub: unitWord(q.unit, v), glyph: "",
      verdict: v === q.answer ? "good" : "bad", note: "" })),
    bestLabel: `${n0(q.answer)} ${unitWord(q.unit, q.answer)}` };
}

// What each outcome is called depends on the question: a product can be a poor fit,
// but a sum is simply not right.
function verdictTitle(c, v) {
  if (v === "timeout") return "Walked out";
  if (c.kind === "secondary") return { good: "Great fit", ok: "It'll do", bad: "Poor fit" }[v];
  if (c.kind === "primary") return { good: "Correct", bad: "Wrong memory" }[v];
  if (c.drive) return { good: "Perfect fit", ok: "Too big", bad: "Too small" }[v];
  return { good: "Correct", bad: "Not quite" }[v];
}

// ---------------------------------------------------------------------------
// Building a day: 4 secondary, 2 primary and 2 capacity customers, none seen recently,
// and no two with the same right answer.
// ---------------------------------------------------------------------------
function readRecent() { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch { return []; } }
function writeRecent(ids) { try { localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(-36))); } catch {} }

function choose(pool, count, recent, keyOf) {
  const fresh = shuffle(pool.filter(x => !recent.includes(x.id)));
  const stale = shuffle(pool.filter(x => recent.includes(x.id)));
  const out = [], keys = new Set();
  for (const x of [...fresh, ...stale]) {
    if (out.length >= count) break;
    const k = keyOf(x);
    if (keys.has(k)) continue;
    keys.add(k);
    out.push(x);
  }
  return out;
}

function buildDay() {
  const recent = readRecent();
  const secondary = choose(SECONDARY, 4, recent, sc => [].concat(sc.best)[0])
    .map(sc => secondaryCustomer(sc, !sc.tech && !sc.noTech && Math.random() < 0.2));
  const primary = choose(PRIMARY, 2, recent, sc => sc.best).map(primaryCustomer);
  const capacity = choose(CAPACITY, 2, recent, t => t.group).map(capacityCustomer).filter(Boolean);
  let day = shuffle([...secondary, ...primary, ...capacity]);
  // Open with a storage customer rather than a sum.
  const first = day.findIndex(c => c.kind === "secondary");
  if (first > 0) day = [day[first], ...day.filter((_, i) => i !== first)];
  writeRecent([...recent.filter(id => !day.some(c => c.id === id)), ...day.map(c => c.id)]);
  return day.map(c => ({ ...c, limit: TIME[c.kind], sale: SALE[c.kind] }));
}

// ---------------------------------------------------------------------------
// Game state
// ---------------------------------------------------------------------------
let s = null;            // the current day
let phase = "intro";     // intro | ask | answered | summary
let paused = false;
let raf = 0, t0 = 0, carried = 0, lastTick = 0;

const cur = () => s.customers[s.i];
const daysDone = () => Profile.get().stats["storage-days"] || 0;

function initials(name) {
  const words = name.replace(/^(Mr|Mrs|Ms|Dr|Captain|The)\s+/, "").split(/\s+/);
  return words.map(w => w[0]).join("").slice(0, 2).toUpperCase();
}
function tone(name) { let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 997; return h % 4; }

function renderRep() {
  const rep = s ? s.rep : MAX_REP;
  $("rep").innerHTML = Array.from({ length: MAX_REP }, (_, i) => `<span class="ss-star${i < rep ? " is-on" : ""}">${icon("star", 15)}</span>`).join("");
  $("rep").setAttribute("aria-label", `Reputation ${rep} out of ${MAX_REP}`);
}

function renderHud() {
  $("day").textContent = s ? s.day : daysDone() + 1;
  $("score").textContent = money(s ? s.score : 0);
  $("streak").textContent = s ? s.streak : 0;
  renderRep();
}

function renderQueue() {
  const glyphs = { good: "check", ok: "minus", bad: "cross", timeout: "exit" };
  $("queue").innerHTML = Array.from({ length: s ? s.customers.length : PER_DAY }, (_, i) => {
    const entry = s?.log[i];
    const isCur = s && i === s.i && phase !== "summary" && !entry;
    const state = entry ? entry.verdict : isCur ? "current" : "waiting";
    const label = `Customer ${i + 1}${entry ? ": " + verdictTitle(entry.c, entry.verdict).toLowerCase() : isCur ? ": being served" : ""}`;
    return `<li class="ss-dot ss-dot--${state}" aria-label="${label}"${isCur ? ' aria-current="step"' : ""}>${entry ? glyph(glyphs[entry.verdict], 13) : `<span>${i + 1}</span>`}</li>`;
  }).join("");
}

function optionHtml(o, i) {
  return `<button class="ss-option${o.glyph ? "" : " ss-option--num"}" type="button" data-i="${i}" aria-keyshortcuts="${i + 1}">
    <span class="kbd ss-option__key" aria-hidden="true">${i + 1}</span>
    ${o.glyph ? `<span class="ss-option__glyph">${glyph(o.glyph, 26)}</span>` : ""}
    <span class="ss-option__text"><span class="ss-option__name">${escapeHtml(o.name)}</span>${o.sub ? `<span class="ss-option__sub">${escapeHtml(o.sub)}</span>` : ""}</span>
    <span class="ss-option__mark" aria-hidden="true"></span><span class="sr-only ss-option__sr"></span>
  </button>`;
}

function renderCustomer(c, { demo = false } = {}) {
  $("cust-avatar").textContent = initials(c.name);
  $("cust-avatar").dataset.tone = tone(c.name);
  $("cust-name").textContent = c.name;
  $("cust-role").textContent = c.role;
  $("cust-tag").textContent = c.tag;
  $("cust-need").textContent = demo ? c.need : `“${c.need}”`;
  $("shelf-prompt").textContent = c.prompt;
  $("options").innerHTML = c.options.map(optionHtml).join("");
  $("options").classList.toggle("ss-options--three", c.options.length === 3);
  $("options").classList.remove("is-done");
  hideFeedback($("feedback"));
  $("next-row").classList.add("hidden");
  setPatience(1);
  const card = $("customer");
  card.classList.remove("is-entering");
  if (!demo && !reducedMotion()) { void card.offsetWidth; card.classList.add("is-entering"); }
}

function setPatience(frac) {
  const f = Math.max(0, Math.min(1, frac));
  const fill = $("patience");
  fill.style.transform = `scaleX(${f})`;
  fill.dataset.level = f > 0.5 ? "high" : f > 0.25 ? "mid" : "low";
  $("patience-track").setAttribute("aria-valuenow", String(Math.round(f * 10) * 10));
}

// A shop front to sit behind the start screen.
function renderDemo() {
  renderCustomer({ name: "Storage Shop", role: "Open 9 till 5", tag: "Spec 1.1 and 1.2", need: "Magnetic, optical or solid state – we stock the lot.",
    prompt: "Today's stock", options: ["hdd", "bluray", "ssd", "sd"].map(id => ({ name: DEVICES[id].name, sub: TECH[DEVICES[id].tech].name, glyph: DEVICES[id].glyph })) }, { demo: true });
  document.querySelectorAll(".ss-option").forEach(b => { b.disabled = true; });
}

// ---------------------------------------------------------------------------
// Playing a day
// ---------------------------------------------------------------------------
function startDay() {
  stopTimer();
  s = { day: daysDone() + 1, customers: buildDay(), i: 0, score: 0, rep: MAX_REP, streak: 0, log: [],
    sales: 0, tips: 0, streakBonus: 0, repBonus: 0, finished: false };
  Arcade.combo = 0;
  Arcade._showCombo();
  paused = false;
  $("summary").classList.add("hidden");
  $("stage").classList.remove("hidden");
  $("overlay").classList.add("hidden");
  $("intro").classList.add("hidden");
  $("stage").classList.remove("is-intro");
  $("scene").inert = false;
  $("scene").removeAttribute("aria-hidden");
  $("pause").disabled = false;
  $("pause").textContent = "Pause";
  showCustomer();
  scrollStageIntoView();
}

function showCustomer() {
  phase = "ask";
  const c = cur();
  renderCustomer(c);
  renderHud();
  renderQueue();
  carried = 0;
  lastTick = Math.ceil(c.limit);
  startTimer();
  $("cust-need").focus({ preventScroll: true });
}

function startTimer() {
  cancelAnimationFrame(raf);
  t0 = performance.now();
  raf = requestAnimationFrame(tick);
}
function stopTimer() { cancelAnimationFrame(raf); raf = 0; }
function elapsed(now = performance.now()) { return carried + (now - t0) / 1000; }

function tick(now) {
  if (phase !== "ask" || paused) return;
  const c = cur();
  const left = c.limit - elapsed(now);
  setPatience(left / c.limit);
  const whole = Math.ceil(left);
  if (whole < lastTick) {
    lastTick = whole;
    if (whole <= 5 && whole > 0) Sfx.play("tick");
  }
  if (left <= 0) { resolve(null); return; }
  raf = requestAnimationFrame(tick);
}

function resolve(index) {
  if (phase !== "ask" || paused) return;
  stopTimer();
  phase = "answered";
  const c = cur();
  const opt = index === null ? null : c.options[index];
  const verdict = opt ? opt.verdict : "timeout";
  const buttons = [...$("options").children];
  const entry = { c, pick: opt, verdict, earned: 0, sale: 0, tip: 0, bonus: 0 };

  if (verdict === "good") {
    s.streak++;
    const left = Math.max(0, 1 - elapsed() / c.limit);
    entry.sale = c.sale;
    entry.tip = Math.round((MAX_TIP * left) / 5) * 5;
    entry.bonus = Math.min(STREAK_CAP, (s.streak - 1) * STREAK_STEP);
    Arcade.hit(5, buttons[index]);
  } else if (verdict === "ok") {
    s.streak = 0;
    entry.sale = OK_SALE;
    Arcade.combo = 0;
    Arcade._showCombo();
    Sfx.play("click");
  } else {
    s.streak = 0;
    s.rep = Math.max(0, s.rep - 1);
    Arcade.miss($("customer"));
    if (verdict === "timeout") Sfx.play("hurt");
  }
  entry.earned = entry.sale + entry.tip + entry.bonus;
  s.score += entry.earned;
  s.sales += entry.sale;
  s.tips += entry.tip;
  s.streakBonus += entry.bonus;
  s.log.push(entry);

  $("options").classList.add("is-done");
  buttons.forEach((b, i) => {
    const o = c.options[i];
    b.disabled = true;
    const sr = b.querySelector(".ss-option__sr");
    const mark = b.querySelector(".ss-option__mark");
    if (o.verdict === "good") { b.classList.add("is-best"); sr.textContent = i === index ? " – your choice: best choice" : " – best choice"; mark.innerHTML = glyph("check", 18); }
    if (i === index && o.verdict === "ok") { b.classList.add("is-ok"); sr.textContent = ` – your choice: ${verdictTitle(c, "ok").toLowerCase()}`; mark.innerHTML = glyph("minus", 18); }
    if (i === index && o.verdict === "bad") { b.classList.add("is-wrong"); sr.textContent = ` – your choice: ${verdictTitle(c, "bad").toLowerCase()}`; mark.innerHTML = glyph("cross", 18); }
    if (i === index) b.classList.add("is-picked");
  });
  showVerdict(entry);

  const last = s.i + 1 >= s.customers.length || s.rep <= 0;
  $("next").innerHTML = last ? `Close the shop ${icon("arrow", 16)}` : `Next customer ${icon("arrow", 16)}`;
  $("next-row").classList.remove("hidden");
  renderHud();
  renderQueue();
  $("next").focus({ preventScroll: true });
  if (!isVisible($("next"))) $("next").scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
}

function showVerdict(e) {
  const c = e.c;
  const parts = {
    good: { cls: "good", glyph: "check", title: verdictTitle(c, "good"), amount: `+${money(e.earned)}` },
    ok: { cls: "ss-ok", glyph: "minus", title: verdictTitle(c, "ok"), amount: `+${money(e.earned)}` },
    bad: { cls: "bad", glyph: "cross", title: verdictTitle(c, "bad"), amount: "−1 star" },
    timeout: { cls: "bad", glyph: "exit", title: "The customer walked out", amount: "−1 star" },
  }[e.verdict];
  let body = "";
  if (e.verdict === "ok") body += `${escapeHtml(e.pick.note)} `;
  if (e.verdict !== "good") body += `The best answer: <b>${escapeHtml(c.bestLabel)}</b>. `;
  body += escapeHtml(c.why);
  const earn = e.verdict === "good"
    ? `<p class="ss-earn">Sale ${money(e.sale)}${e.tip ? ` · Speed tip ${money(e.tip)}` : ""}${e.bonus ? ` · Streak bonus ${money(e.bonus)}` : ""}</p>`
    : e.verdict === "ok" ? `<p class="ss-earn">Small sale ${money(e.sale)} · Streak reset</p>`
    : `<p class="ss-earn">${s.rep > 0 ? `Reputation ${s.rep} of ${MAX_REP}` : "Reputation gone – the shop has to close"}</p>`;
  const el = $("feedback");
  el.className = `feedback show ss-feedback ${parts.cls}`;
  el.innerHTML = `<div class="ss-verdict"><span class="ss-verdict__icon">${glyph(parts.glyph, 16)}</span><b>${parts.title}</b><span class="ss-verdict__amount">${parts.amount}</span></div><p class="ss-why">${body}</p>${earn}`;
}

function nextCustomer() {
  if (phase !== "answered") return;
  if (s.i + 1 >= s.customers.length || s.rep <= 0) { endDay(); return; }
  s.i++;
  showCustomer();
  scrollStageIntoView();
}

function isVisible(el) {
  const r = el.getBoundingClientRect();
  return r.top >= 0 && r.bottom <= innerHeight;
}
function scrollStageIntoView() {
  const r = $("stage").getBoundingClientRect();
  if (r.top < 0 || r.top > innerHeight * 0.5) $("stage").scrollIntoView({ block: "start", behavior: reducedMotion() ? "auto" : "smooth" });
}

function togglePause() {
  if (!s || (phase !== "ask" && !paused)) return;
  paused = !paused;
  if (paused) {
    carried = elapsed();
    stopTimer();
    $("overlay").classList.remove("hidden");
    $("paused").classList.remove("hidden");
    $("scene").inert = true;
    $("pause").textContent = "Resume";
    $("resume").focus();
  } else {
    $("overlay").classList.add("hidden");
    $("paused").classList.add("hidden");
    $("scene").inert = false;
    $("pause").textContent = "Pause";
    startTimer();
    $("cust-need").focus({ preventScroll: true });
  }
}

// ---------------------------------------------------------------------------
// Closing time
// ---------------------------------------------------------------------------
function endDay() {
  if (s.finished) return;
  s.finished = true;
  phase = "summary";
  stopTimer();
  s.repBonus = s.rep * REP_BONUS;
  s.score += s.repBonus;
  Arcade.stat("storage-days");
  const hadBadge = Boolean(Profile.get().badges["storage-tycoon"]);
  const good = s.log.filter(e => e.verdict === "good").length;
  const { record } = Arcade.finish(GAME, s.score, { xp: 10 + good * 2 });
  if (s.score >= TYCOON) Arcade.unlock("storage-tycoon");
  const closedEarly = s.rep <= 0 && s.log.length < s.customers.length;
  if (!record) Sfx.play(closedEarly ? "lose" : good >= 6 ? "win" : "click");
  $("best").textContent = fmtNum(getBest(GAME));
  $("pause").disabled = true;
  renderHud();
  renderSummary({ record, closedEarly, good, hadBadge });
}

function callCard(title, e, empty) {
  if (!e) return `<div class="ss-call"><div class="ss-call__label">${title}</div><p class="ss-call__empty">${empty}</p></div>`;
  const picked = e.pick ? escapeHtml(e.pick.name + (e.c.numeric ? " " + e.pick.sub : "")) : "nothing";
  const tone = e.verdict === "good" ? "success" : e.verdict === "ok" ? "warning" : "danger";
  const amount = e.verdict === "good" || e.verdict === "ok" ? `+${money(e.earned)}` : e.verdict === "timeout" ? "Walked out" : "−1 star";
  return `<div class="ss-call ss-call--${tone}">
    <div class="ss-call__label">${title}<span class="badge badge--${tone}">${amount}</span></div>
    <div class="ss-call__who">${escapeHtml(e.c.name)} <span>· ${escapeHtml(e.c.role)}</span></div>
    <p class="ss-call__need">“${escapeHtml(e.c.need)}”</p>
    <p class="ss-call__pick">${e.verdict === "timeout" ? "They gave up waiting." : `You chose <b>${picked}</b>.`}${e.verdict !== "good" ? ` Best: <b>${escapeHtml(e.c.bestLabel)}</b>.` : ""}</p>
  </div>`;
}

function reviewItem(e) {
  const badge = [{ good: "success", ok: "warning", bad: "danger", timeout: "danger" }[e.verdict], verdictTitle(e.c, e.verdict)];
  const picked = e.pick ? escapeHtml(e.pick.name + (e.c.numeric ? " " + e.pick.sub : "")) : "–";
  return `<div class="item ss-review"><div class="item__main">
    <div class="item__title"><span class="badge badge--${badge[0]}">${glyph({ good: "check", ok: "minus", bad: "cross", timeout: "exit" }[e.verdict], 12)} ${badge[1]}</span> <span class="spec-tag">${escapeHtml(e.c.tag)}</span></div>
    <p class="ss-review__need">“${escapeHtml(e.c.need)}”</p>
    <div class="item__meta"><span>You chose: <b>${picked}</b></span>${e.verdict === "good" ? "" : `<span>Best: <b>${escapeHtml(e.c.bestLabel)}</b></span>`}</div>
    <p class="ss-review__why">${e.verdict === "ok" ? escapeHtml(e.pick.note) + " " : ""}${escapeHtml(e.c.why)}</p>
  </div></div>`;
}

function renderSummary({ record, closedEarly, good, hadBadge }) {
  const served = s.log.length;
  const ok = s.log.filter(e => e.verdict === "ok").length;
  const poor = served - good - ok;
  $("sum-title").textContent = closedEarly ? `Closed early on day ${s.day}` : `Day ${s.day} closed`;
  $("sum-sub").textContent = closedEarly
    ? `Your reputation ran out after ${served} customer${served === 1 ? "" : "s"}. Check the calls below, then try again.`
    : good === served ? `A perfect day: all ${served} customers got the best answer.` : `${good} of ${served} customers got the best answer.`;
  $("sum-stats").innerHTML = [
    ["Takings", money(s.score), record ? "New personal best" : `Best ${money(getBest(GAME))}`, record ? "success" : ""],
    ["Great calls", `${good}/${served}`, `${ok} close · ${poor} wrong or walked out`, ""],
    ["Reputation", `${s.rep}/${MAX_REP}`, s.repBonus ? `+${money(s.repBonus)} word-of-mouth bonus` : "No word-of-mouth bonus", s.rep >= 4 ? "" : s.rep >= 2 ? "warning" : "danger"],
  ].map(([label, value, meta, tone]) => `<div class="stat ss-stat${tone ? " ss-stat--" + tone : ""}"><div class="stat__label">${label}</div><div class="stat__meta">${meta}</div><div class="stat__value">${value}</div></div>`).join("");
  $("sum-breakdown").innerHTML = `Sales <b>${money(s.sales)}</b> · Speed tips <b>${money(s.tips)}</b> · Streak bonuses <b>${money(s.streakBonus)}</b> · Word of mouth <b>${money(s.repBonus)}</b>`;

  const goods = s.log.filter(e => e.verdict === "good");
  const bestCall = goods.length ? goods.reduce((a, b) => (b.earned > a.earned ? b : a)) : null;
  const worstCall = s.log.find(e => e.verdict === "bad" || e.verdict === "timeout") || s.log.find(e => e.verdict === "ok") || null;
  $("sum-calls").innerHTML = callCard("Best call", bestCall, "No great calls today – the storage guide below will help.")
    + callCard("Worst call", worstCall, "None – every customer got the best answer.");

  const toReview = s.log.filter(e => e.verdict !== "good");
  $("review-head").classList.toggle("hidden", !toReview.length);
  $("review").innerHTML = toReview.map(reviewItem).join("");
  $("good-wrap").classList.toggle("hidden", !goods.length);
  $("good-wrap").open = false;
  $("good-count").textContent = String(goods.length);
  $("good-list").innerHTML = goods.map(reviewItem).join("");

  const nowBadge = Boolean(Profile.get().badges["storage-tycoon"]);
  $("badge-note").innerHTML = nowBadge && !hadBadge ? `${icon("star", 14)}<span>Badge unlocked: <b>Storage tycoon</b>, for taking ${money(TYCOON)} in one day.</span>`
    : nowBadge ? "" : `${icon("star", 14)}<span>Take ${money(TYCOON)} in one day to earn the <b>Storage tycoon</b> badge.</span>`;
  $("badge-note").classList.toggle("hidden", !$("badge-note").innerHTML);

  $("stage").classList.add("hidden");
  $("summary").classList.remove("hidden");
  $("summary").scrollIntoView({ block: "start", behavior: reducedMotion() ? "auto" : "smooth" });
  $("sum-title").focus({ preventScroll: true });
}

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------
function intro() {
  phase = "intro";
  $("stage").classList.add("is-intro");
  renderHud();
  renderQueue();
  renderDemo();
  $("scene").inert = true;
  $("scene").setAttribute("aria-hidden", "true");
  document.querySelectorAll("[data-glyph]").forEach(el => { el.innerHTML = glyph(el.dataset.glyph, el.classList.contains("ss-tech__glyph") ? 22 : 18); });
  $("patience-icon").innerHTML = glyph("clock", 14);
  const daily = dailyChallenge();
  $("goal").innerHTML = daily.game.id === GAME && !daily.done
    ? `Today's daily challenge: take <b>${money(daily.target)}</b> in one day.`
    : `Take <b>${money(TYCOON)}</b> in one day to earn the Storage tycoon badge.`;
  $("best").textContent = fmtNum(getBest(GAME));
}

$("options").addEventListener("click", e => {
  const b = e.target.closest(".ss-option");
  if (b && !b.disabled && phase === "ask") resolve(Number(b.dataset.i));
});
$("start").onclick = startDay;
$("again").onclick = startDay;
$("next").onclick = nextCustomer;
$("pause").onclick = togglePause;
$("resume").onclick = togglePause;

document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches("input, textarea, select, [contenteditable]")) return;
  if (e.key === "p" || e.key === "P" || (e.key === "Escape" && (phase === "ask" || paused))) {
    if (phase === "ask") { e.preventDefault(); togglePause(); }
    return;
  }
  if (paused) return;
  if (phase === "intro" && e.key === "Enter" && !e.target.closest("button, a, summary")) {
    e.preventDefault();
    startDay();
    return;
  }
  const n = Number(e.key);
  if (phase === "ask" && Number.isInteger(n) && n >= 1 && n <= cur().options.length) {
    e.preventDefault();
    resolve(n - 1);
  } else if (phase === "answered" && e.key === "Enter" && !e.target.closest("button, a, summary")) {
    e.preventDefault();
    nextCustomer();
  }
});
document.addEventListener("visibilitychange", () => { if (document.hidden && phase === "ask" && !paused) togglePause(); });

intro();

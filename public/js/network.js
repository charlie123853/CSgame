// Packet Path (spec 1.3): carry a packet from a device on the school network to a server on the
// internet. Every hop on the route asks a question about that hop; a right answer forwards the
// packet, a wrong one drops it and costs a life.
const $ = id => document.getElementById(id);

const RULES = { deliveries: 4, lives: 3, hop: 20, delivery: 50, clean: 25, life: 25 };
const GAME_ID = "network";
const RECENT_KEY = "csgame-network-recent";
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------------------------------------------------------------------
// Icons: Lucide-style line drawings for the hardware on the route.
// ---------------------------------------------------------------------------
const PP_ICONS = {
  laptop: '<rect x="4" y="4" width="16" height="11" rx="1.5"/><path d="M2 19h20"/><path d="M4 15l-2 4M20 15l2 4"/>',
  desktop: '<rect x="2" y="3" width="20" height="13" rx="2"/><path d="M8 21h8M12 16v5"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  tablet: '<rect x="4" y="2" width="16" height="20" rx="2.5"/><path d="M11 18h2"/>',
  wifi: '<path d="M2 8.8a15 15 0 0 1 20 0"/><path d="M5 12.9a10 10 0 0 1 14 0"/><path d="M8.5 16.4a5 5 0 0 1 7 0"/><path d="M12 20h.01"/>',
  switch: '<rect x="2" y="8" width="20" height="9" rx="2"/><path d="M6 12.5h.01M9.5 12.5h.01M13 12.5h.01M16.5 12.5h.01"/><path d="M7 8V5M12 8V5M17 8V5"/>',
  router: '<rect x="2" y="13" width="20" height="8" rx="2"/><path d="M6 17h.01M10 17h.01"/><path d="M8 3 5 6l3 3"/><path d="M5 6h7"/><path d="m16 4 3 3-3 3"/><path d="M19 7h-7"/>',
  dns: '<path d="M4 5h11M4 10h7M4 15h5M4 20h5"/><circle cx="16" cy="15" r="3.5"/><path d="m18.6 17.6 3 3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/>',
  video: '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/>',
  packet: '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5"/><path d="M12 22V12"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  dot: '<circle cx="12" cy="12" r="4"/>',
};
function ppIcon(name, size = 20) {
  if (!PP_ICONS[name]) return icon(name, size);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PP_ICONS[name]}</svg>`;
}

// ---------------------------------------------------------------------------
// Revision topics: what the end screen suggests revising, with a one-line reminder.
// ---------------------------------------------------------------------------
const TOPIC_INFO = {
  lan: { name: "LANs and WANs", note: "A LAN covers a small area, such as one school, and the organisation owns the hardware. A WAN covers a large area and usually uses infrastructure owned by others, such as telecoms companies." },
  hardware: { name: "Network hardware", note: "A NIC connects a device to a network. A switch connects devices on a LAN using MAC addresses. A router forwards packets between networks using IP addresses. A WAP lets wireless devices join a wired network." },
  addressing: { name: "IP and MAC addresses", note: "IPv4: 32 bits, four denary numbers (192.168.1.10). IPv6: 128 bits, groups of hex digits. MAC: 48 bits, written in hex and set on the NIC by the manufacturer." },
  media: { name: "Transmission media", note: "Copper (Ethernet) cable carries electrical signals. Fibre optic carries pulses of light, with high bandwidth over long distances. Wi-Fi and Bluetooth use radio waves." },
  wireless: { name: "Wired, wireless and standards", note: "Wired (Ethernet) is usually faster and more reliable. Wireless (Wi-Fi, Bluetooth) is convenient and mobile but slower and easier to intercept. Standards let hardware from different makers work together." },
  topology: { name: "Star and mesh topologies", note: "Star: every device has its own cable to a central switch. A cable fault affects one device, but if the switch fails the whole network fails. Mesh: devices connect to several others, so data can be rerouted, but the cabling is expensive." },
  perf: { name: "Network performance", note: "Performance depends on bandwidth, the number of users sharing it, the transmission media, interference, the error rate and latency." },
  internet: { name: "The internet and packets", note: "The internet is a worldwide collection of networks. Data is split into packets; each carries the destination IP address and a sequence number so it can be routed and reassembled." },
  dns: { name: "DNS", note: "The Domain Name System translates domain names into IP addresses. If a DNS server doesn't hold an address, it asks another DNS server." },
  encryption: { name: "Encryption", note: "Encryption scrambles data so anyone who intercepts it can't read it without the key. It matters most on wireless networks and for HTTPS." },
  protocols: { name: "Protocols", note: "TCP/IP sends data as packets. HTTP fetches web pages; HTTPS does the same but encrypted. FTP transfers files. SMTP sends email. POP and IMAP retrieve it; IMAP keeps mail on the server and syncs devices." },
  layers: { name: "Layers", note: "The TCP/IP model has four layers: application, transport, internet and link. Each layer does one job and only talks to the layers above and below, so a protocol can be changed in one layer without affecting the others." },
  models: { name: "Client–server and peer-to-peer", note: "Client–server: clients request services from a central server, which manages files, security and backups. Peer-to-peer: every computer has equal status and shares resources directly." },
  cloud: { name: "Hosting and the cloud", note: "Hosting means storing a website or files on a server connected to the internet. The cloud is storage and services on remote servers: reachable from anywhere, but it needs a connection and a third party holds the data." },
};

// ---------------------------------------------------------------------------
// The question bank. o[0] is the right answer. hop: where on the route it is asked.
// link: only for wired or Wi-Fi deliveries. tags: which server deliveries it suits.
// {device} becomes the device on this delivery, e.g. "laptop".
// ---------------------------------------------------------------------------
const BANK = [
  // --- Your device and its NIC --------------------------------------------
  { hop: "device", topic: "hardware", q: "What hardware does the {device} need to connect to a network at all?",
    o: ["A network interface card (NIC)", "A DNS server", "A web browser", "A router built into the CPU"],
    e: "A NIC (network interface controller or card) is the hardware that connects a device to a network, wired or wireless. Most are built into the motherboard." },
  { hop: "device", topic: "hardware", q: "What is the NIC's job when the {device} sends data?",
    o: ["It turns the data into signals that can travel over the network", "It translates domain names into IP addresses", "It stores web pages for other devices", "It forwards packets between different networks"],
    e: "The NIC sends and receives data as electrical, light or radio signals. It has a MAC address so the device can be identified on the LAN." },
  { hop: "device", topic: "addressing", q: "Which address is given to the {device}'s NIC by the manufacturer?",
    o: ["A MAC address", "An IP address", "A domain name", "A URL"],
    e: "A MAC address is assigned to the NIC when it is made. Switches use MAC addresses to send data to the right device on a LAN." },
  { hop: "device", topic: "addressing", q: "Which of these is a MAC address?",
    o: ["3C:22:FB:9A:01:7E", "192.168.1.10", "2001:db8::1", "www.greenfield.sch.uk"],
    e: "MAC addresses are written as 12 hexadecimal digits in six pairs. 192.168.1.10 is an IPv4 address and 2001:db8::1 is an IPv6 address." },
  { hop: "device", topic: "addressing", q: "How many bits are there in a MAC address?",
    o: ["48", "32", "128", "8"],
    e: "A MAC address is 48 bits (6 bytes), usually shown as 12 hex digits. For comparison, IPv4 addresses are 32 bits and IPv6 addresses are 128 bits." },
  { hop: "device", topic: "addressing", q: "Which statement about MAC addresses is true?",
    o: ["They are written in hexadecimal and are meant to be unique to each NIC", "They change every time the device joins a new network", "They are handed out by DNS servers", "They are 32 bits long"],
    e: "The manufacturer sets the MAC address on the NIC. It's the IP address that can change when a device joins a different network." },
  { hop: "device", topic: "media", link: "wired", q: "The {device} is plugged in with a twisted-pair Ethernet cable. How does the cable carry the data?",
    o: ["As electrical signals through copper wires", "As pulses of light through glass", "As radio waves", "As sound waves"],
    e: "Ethernet cables such as Cat 6 are twisted-pair copper and carry electrical signals. Fibre optic cables carry pulses of light." },
  { hop: "device", topic: "wireless", q: "Why might a student choose a wired connection for online gaming rather than Wi-Fi?",
    o: ["It is usually faster and more reliable, with less interference", "It lets them move around more freely", "It doesn't need a NIC", "It works without a router or switch"],
    e: "Wired connections give higher, steadier speeds and suffer less interference. Wireless is more convenient but can be slower and is affected by walls and other devices." },
  { hop: "device", topic: "wireless", q: "Which is an advantage of a wireless connection over a wired one?",
    o: ["Devices can move around without being tied to a cable", "It is always faster", "It can't be intercepted", "It never suffers from interference"],
    e: "Wireless means freedom to move and no cables to lay. But it is usually slower, suffers interference and is easier to intercept, so it needs encryption." },
  { hop: "device", topic: "wireless", q: "A student pairs wireless earbuds with their phone. Which connection does this use?",
    o: ["Bluetooth", "Ethernet", "Fibre optic", "DNS"],
    e: "Bluetooth is a short-range wireless standard (about 10 metres) for connecting nearby devices directly, such as earbuds, keyboards and phones." },
  { hop: "device", topic: "wireless", link: "wired", q: "The {device} uses Ethernet. What is Ethernet?",
    o: ["A set of standards for wired networks", "A type of wireless signal", "A program that blocks viruses", "The worldwide network of networks"],
    e: "Ethernet is a family of standards (protocols) for wired LANs. It sets out how devices format data and send it over cables." },

  // --- Wireless access point ---------------------------------------------
  { hop: "wap", topic: "hardware", q: "What does a wireless access point (WAP) do?",
    o: ["Lets wireless devices connect to a wired network", "Translates domain names into IP addresses", "Stores files for other computers", "Gives every device its MAC address"],
    e: "A WAP sends and receives radio signals so wireless devices can join the network. It is cabled to the wired network, usually to a switch or router." },
  { hop: "wap", topic: "media", q: "What carries the data between the {device} and the access point?",
    o: ["Radio waves", "Pulses of light", "Electrical signals in copper wire", "Sound waves"],
    e: "Wi-Fi sends data using radio waves, so no cable is needed between the device and the access point." },
  { hop: "wap", topic: "encryption", q: "Why should the school's Wi-Fi be encrypted (for example with WPA2 or WPA3)?",
    o: ["So intercepted signals can't be read without the key", "To make the signal reach further", "So devices don't need a NIC", "To stop interference from other devices"],
    e: "Radio signals can be picked up by anyone in range. Encryption scrambles the data so only devices with the key can read it." },
  { hop: "wap", topic: "perf", q: "Thirty students on one access point all start streaming video. What is most likely to happen?",
    o: ["Each gets a slower connection, because the bandwidth is shared", "Everyone's connection gets faster", "The access point switches to a wired connection", "The DNS server stops working"],
    e: "The more users share a connection, the less bandwidth each one gets, so performance drops." },
  { hop: "wap", topic: "perf", q: "Which of these is most likely to make the Wi-Fi slower?",
    o: ["Thick walls and interference from other wireless devices", "Using a strong Wi-Fi password", "Visiting websites that use HTTPS", "The device having a MAC address"],
    e: "Wireless signals weaken with distance and obstacles. Interference causes errors, and the damaged data has to be sent again." },
  { hop: "wap", topic: "wireless", q: "What is Wi-Fi?",
    o: ["A family of standards for wireless networks", "A type of fibre optic cable", "A protocol for sending email", "Another name for the internet"],
    e: "Wi-Fi is a set of wireless networking standards. Devices from different makers can connect to each other because they all follow it." },
  { hop: "wap", topic: "wireless", q: "What is a network standard?",
    o: ["An agreed set of rules, so hardware and software from different makers work together", "The fastest speed a network can reach", "A licence to use the internet", "A type of network cable"],
    e: "Standards such as Wi-Fi and Ethernet are agreed rules. Because manufacturers follow them, a phone from one company can connect to an access point from another." },
  { hop: "wap", topic: "wireless", q: "Compared with Wi-Fi, Bluetooth…",
    o: ["has a much shorter range and connects a few nearby devices", "is faster and used for whole-school networks", "needs a cable", "uses light instead of radio waves"],
    e: "Both use radio waves. Bluetooth has a short range and low bandwidth, for pairing devices directly. Wi-Fi covers a building and connects many devices to a network." },
  { hop: "wap", topic: "wireless", q: "Which is a drawback of wireless networks compared with wired ones?",
    o: ["Signals are easier to intercept, so encryption is essential", "Devices have to stay at their desks", "A cable must be laid to every room", "They can't connect to the internet"],
    e: "Anyone in range can pick up radio signals, and walls and interference reduce speed. Wired networks are harder to tap into and usually faster." },

  // --- Switch -----------------------------------------------------------
  { hop: "switch", topic: "hardware", q: "What does a switch do?",
    o: ["Connects devices on a LAN and forwards data to the right device", "Connects the LAN to the internet", "Translates domain names into IP addresses", "Converts data into radio waves"],
    e: "A switch connects the devices in a LAN and forwards data only to the device it is meant for." },
  { hop: "switch", topic: "addressing", q: "How does the switch know which device on the LAN to send the data to?",
    o: ["It reads the destination MAC address", "It reads the destination domain name", "It sends the data to every device", "It asks the DNS server"],
    e: "A switch keeps a table of which MAC address is connected to which port, so it can send data straight to the right device." },
  { hop: "switch", topic: "addressing", q: "Which address does a switch use, and which does a router use?",
    o: ["Switch: MAC address. Router: IP address.", "Switch: IP address. Router: MAC address.", "Both use domain names.", "Switch: IP address. Router: domain name."],
    e: "Switches work inside a LAN using MAC addresses. Routers move packets between networks using IP addresses." },
  { hop: "switch", topic: "topology", q: "Every computer in the classroom has its own cable to the switch. Which topology is this?",
    o: ["Star", "Mesh", "Bus", "Ring"],
    e: "In a star topology every device has its own connection to a central switch." },
  { hop: "switch", topic: "topology", q: "In a star network, the cable to one computer is cut. What happens?",
    o: ["Only that computer loses its connection", "The whole network stops working", "Every computer slows to half speed", "The data is rerouted through other computers"],
    e: "Each device has its own cable to the switch, so a cable fault only affects that one device." },
  { hop: "switch", topic: "topology", q: "In a star network, the central switch fails. What happens?",
    o: ["The whole network stops working", "Only one computer is affected", "The data is rerouted automatically", "Nothing: the computers connect to each other directly"],
    e: "All data passes through the central switch, so if it fails no device can communicate. That's the main weakness of a star topology." },
  { hop: "switch", topic: "topology", q: "Which is an advantage of a star topology?",
    o: ["New devices are easy to add, and one cable fault only affects one device", "It needs no cables at all", "Every device is connected to every other device", "It keeps working if the switch fails"],
    e: "Star networks are simple to extend and reliable: a fault in one cable doesn't affect the others. The switch is the single point of failure." },
  { hop: "switch", topic: "lan", q: "What makes the school network a LAN?",
    o: ["It covers one small site and the school owns the hardware", "It covers a large area, such as a whole country", "It always uses fibre optic cables", "It is connected to the internet"],
    e: "A LAN (local area network) covers a small geographical area, and the organisation owns its hardware. A WAN covers a large area and often uses infrastructure owned by others." },
  { hop: "switch", topic: "perf", q: "A switch sends data only to the device it's addressed to. Why does this help?",
    o: ["It cuts unnecessary traffic, so the network performs better", "It means devices don't need NICs", "It encrypts all the data", "It translates domain names into IP addresses"],
    e: "Sending data only where it needs to go means less traffic on the LAN, so there is more bandwidth for everyone." },

  // --- Router -----------------------------------------------------------
  { hop: "router", topic: "hardware", q: "What is the main job of a router?",
    o: ["To forward packets between networks using IP addresses", "To connect devices within a LAN using MAC addresses", "To translate domain names into IP addresses", "To store websites"],
    e: "A router connects different networks, such as the school LAN and the internet, and sends each packet towards its destination using its IP address." },
  { hop: "router", topic: "hardware", q: "The packet is heading for a server in another country. Which device sends it out of the school LAN?",
    o: ["The router", "The switch", "The NIC in the server", "The wireless access point"],
    e: "The router is the gateway between the LAN and other networks, such as the internet." },
  { hop: "router", topic: "hardware", q: "Which statement about routers is true?",
    o: ["They read each packet's destination IP address and choose where to send it next", "They only work with wireless devices", "They give every device its MAC address", "They store a copy of every website"],
    e: "Routers look at the destination IP address in each packet's header and forward it along the best available route." },
  { hop: "router", topic: "addressing", q: "Which of these is a valid IPv4 address?",
    o: ["192.168.1.10", "192.168.1.300", "3C:22:FB:9A:01:7E", "2001:db8:85a3::7334"],
    e: "IPv4 addresses are four numbers from 0 to 255 separated by dots. 300 is too big, the third is a MAC address and the last is an IPv6 address." },
  { hop: "router", topic: "addressing", q: "How many bits are there in an IPv4 address?",
    o: ["32", "48", "64", "128"],
    e: "IPv4 addresses are 32 bits: four 8-bit numbers. IPv6 addresses are 128 bits and MAC addresses are 48 bits." },
  { hop: "router", topic: "addressing", q: "Why was IPv6 introduced?",
    o: ["IPv4 was running out of addresses", "IPv4 couldn't carry images or video", "To replace MAC addresses", "To make DNS unnecessary"],
    e: "IPv4's 32 bits give about 4.3 billion addresses, not enough for every device. IPv6 uses 128 bits, giving a vast number of addresses." },
  { hop: "router", topic: "addressing", q: "How is an IPv6 address written?",
    o: ["As groups of hexadecimal digits separated by colons", "As four denary numbers separated by dots", "As a domain name such as www.bbc.co.uk", "As a single 10-digit number"],
    e: "For example 2001:0db8:85a3:0000:0000:8a2e:0370:7334: eight groups of four hex digits. IPv4 uses four denary numbers separated by dots." },
  { hop: "router", topic: "addressing", q: "Which is a difference between an IP address and a MAC address?",
    o: ["An IP address can change when a device joins another network; a MAC address is set on the NIC", "MAC addresses are used to route data across the internet; IP addresses only work in a LAN", "IP addresses are 48 bits; MAC addresses are 32 bits", "There is no difference"],
    e: "A device gets an IP address from the network it joins, so it can change. Its MAC address belongs to its NIC." },
  { hop: "router", topic: "lan", q: "A school links its two sites in different towns using lines rented from a telecoms company. What type of network is this?",
    o: ["A WAN", "A LAN", "A peer-to-peer network", "A star topology"],
    e: "A WAN covers a large geographical area and usually uses infrastructure owned by third parties, such as leased lines." },
  { hop: "router", topic: "lan", q: "What do LAN and WAN stand for?",
    o: ["Local area network and wide area network", "Linked access node and wireless access network", "Large area network and wired area network", "Local access number and web area network"],
    e: "A local area network covers a small area such as one building. A wide area network connects LANs over a large geographical area." },
  { hop: "router", topic: "internet", q: "Data is split into packets before it is sent. What does every packet carry so routers can forward it?",
    o: ["The destination IP address", "A copy of the whole file", "The user's password", "A list of every router it must pass through"],
    e: "Each packet has a header with the source and destination IP addresses and a sequence number. Routers read the destination address and choose the next step of the route as they go." },

  // --- DNS ----------------------------------------------------------------
  { hop: "dns", topic: "dns", q: "What does a DNS server do?",
    o: ["Translates domain names into IP addresses", "Translates IP addresses into MAC addresses", "Stores the files for websites", "Encrypts data sent over the internet"],
    e: "DNS (Domain Name System) looks up the IP address for a domain name such as www.bbc.co.uk, so the request can be sent to the right server." },
  { hop: "dns", topic: "dns", q: "Why do we type domain names rather than IP addresses?",
    o: ["Names are much easier for people to remember", "Computers can't read IP addresses", "Names make the connection faster", "Names encrypt the website"],
    e: "People remember names like ocr.org.uk far more easily than strings of numbers. DNS does the translation for us." },
  { hop: "dns", topic: "dns", q: "The {device} asks DNS about the server's domain name. What comes back?",
    o: ["The server's IP address", "The web page itself", "The {device}'s MAC address", "The server's password"],
    e: "The DNS server replies with the IP address for that domain name. The packet can then be addressed to that IP address." },
  { hop: "dns", topic: "dns", q: "A DNS server doesn't have the IP address for a domain. What does it do?",
    o: ["Passes the request on to another DNS server", "Makes up a new IP address", "Sends the request to every computer on the LAN", "Deletes the domain name"],
    e: "DNS is spread across many servers. If one doesn't hold the record, it asks another server, then passes the answer back." },
  { hop: "dns", topic: "dns", q: "Which part of https://www.example.com/index.html is the domain name?",
    o: ["www.example.com", "https", "index.html", "The whole address"],
    e: "https is the protocol, www.example.com is the domain name that DNS translates, and /index.html is the file on the server." },
  { hop: "dns", topic: "dns", q: "The school's DNS server goes down. What happens?",
    o: ["Websites can't be found by name, even though the web servers are still running", "Every website is deleted", "Web pages load faster", "Devices lose their MAC addresses"],
    e: "Without DNS, the browser can't turn names into IP addresses. You could still reach a server if you knew its IP address." },
  { hop: "dns", topic: "dns", q: "What does DNS stand for?",
    o: ["Domain Name System", "Data Network Server", "Digital Name Service", "Domain Network Switch"],
    e: "The Domain Name System is the worldwide directory that matches domain names with IP addresses." },
  { hop: "dns", topic: "dns", q: "The {device} visited this site an hour ago. Why might it not need to ask DNS again?",
    o: ["It saved (cached) the IP address from last time", "Domain names never change", "The router stores every web page", "The server sends its address every minute"],
    e: "Devices and DNS servers keep recent lookups for a while, so repeat visits skip the lookup and load more quickly." },

  // --- The internet ---------------------------------------------------------
  { hop: "internet", topic: "internet", q: "What is the internet?",
    o: ["A worldwide collection of computer networks", "A single giant computer that stores every website", "Exactly the same thing as the World Wide Web", "A network owned by one company"],
    e: "The internet is a global WAN made of networks connected together. The World Wide Web is one service that runs over it." },
  { hop: "internet", topic: "lan", q: "Which of these is a WAN?",
    o: ["The internet", "Five computers in a classroom connected to a switch", "A phone paired with Bluetooth earbuds", "The network in one house"],
    e: "The internet is the biggest WAN of all: it connects networks across the whole world." },
  { hop: "internet", topic: "topology", q: "Routers on the internet are connected in a mesh. Why does that help the packet?",
    o: ["If one link fails, the data can be rerouted another way", "Only one cable is needed", "Every packet must take the same route", "It removes the need for IP addresses"],
    e: "In a mesh, devices connect to several others, so there are many possible routes. If one link fails, data takes another path." },
  { hop: "internet", topic: "topology", q: "What is the main drawback of a mesh topology?",
    o: ["It needs a lot of cabling, so it is expensive", "If one cable fails, the whole network fails", "Data can only travel one way", "It can only connect two devices"],
    e: "Connecting each device to several others needs lots of cables, which cost more to install and maintain." },
  { hop: "internet", topic: "media", q: "The links between countries carry huge amounts of data as pulses of light. Which transmission media is this?",
    o: ["Fibre optic cable", "Copper Ethernet cable", "Bluetooth", "Wi-Fi"],
    e: "Fibre optic cables carry light. They have very high bandwidth over long distances and don't suffer electrical interference, so they form the internet's backbone." },
  { hop: "internet", topic: "perf", q: "What is bandwidth?",
    o: ["The amount of data that can be sent in a given time", "The delay before data arrives", "The number of devices on a network", "The width of a network cable"],
    e: "Bandwidth is the maximum amount of data that can be sent per second, measured in bits per second (such as Mbps)." },
  { hop: "internet", topic: "perf", q: "What is latency?",
    o: ["The delay between data being sent and arriving", "The amount of data sent per second", "The number of errors in a transmission", "The strength of a Wi-Fi signal"],
    e: "Latency is a delay, usually measured in milliseconds. High latency causes lag in games and video calls, even with plenty of bandwidth." },
  { hop: "internet", topic: "perf", q: "Lots of packets arrive damaged and have to be sent again. Which factor is hurting performance?",
    o: ["A high error rate", "A high bandwidth", "Too few users", "A star topology"],
    e: "When the error rate is high, damaged packets must be resent, which wastes bandwidth and slows the transfer." },
  { hop: "internet", topic: "perf", q: "Which change would most likely improve the school's network performance?",
    o: ["Replacing old copper cables with fibre optic", "Adding many more users", "Moving the access point behind a thick wall", "Using much longer copper cables"],
    e: "Fibre optic has far more bandwidth than copper and suffers less interference. More users, obstacles and long copper runs all reduce performance." },
  { hop: "internet", topic: "protocols", q: "What is TCP/IP?",
    o: ["A set of protocols for splitting data into packets, addressing them and sending them across networks", "A type of cable used for WANs", "A program that stops viruses", "The address of a website"],
    e: "TCP splits data into packets, checks they all arrive and puts them back in order. IP addresses each packet and routes it to its destination." },
  { hop: "internet", topic: "protocols", q: "Which protocol addresses packets and routes them across networks?",
    o: ["IP", "TCP", "HTTP", "SMTP"],
    e: "IP (Internet Protocol) handles addressing and routing. TCP makes sure every packet arrives and is put back in the right order." },
  { hop: "internet", topic: "protocols", q: "A packet goes missing on its way across the internet. Which protocol notices and has it sent again?",
    o: ["TCP", "IP", "HTTP", "DNS"],
    e: "TCP (Transmission Control Protocol) checks that every packet arrives. If one is missing or damaged, it is sent again." },
  { hop: "internet", topic: "internet", q: "Packets from one file can take different routes and arrive out of order. How is the file rebuilt?",
    o: ["TCP uses each packet's sequence number to put them back in order", "Packets always arrive in order, so nothing is needed", "The DNS server sorts them", "The router resends the whole file"],
    e: "Each packet carries a sequence number. TCP on the receiving device reassembles them in order and asks for any that are missing." },
  { hop: "internet", topic: "encryption", q: "The packet's data is encrypted before it crosses the internet. Why?",
    o: ["So anyone who intercepts it can't understand it without the key", "So it travels faster", "So it takes up less space", "So routers can read it more easily"],
    e: "Data crossing the internet passes through networks owned by many others. Encryption turns it into ciphertext that is useless without the key." },
  { hop: "internet", topic: "layers", q: "Which layer of the TCP/IP model does IP belong to?",
    o: ["The internet layer", "The application layer", "The transport layer", "The link layer"],
    e: "Application: HTTP, HTTPS, FTP, SMTP, POP and IMAP. Transport: TCP. Internet: IP. Link: Ethernet and Wi-Fi." },
  { hop: "internet", topic: "layers", q: "Why are network protocols organised into layers?",
    o: ["Each layer has one job, so a protocol in one layer can be changed without affecting the others", "So data travels faster down the cable", "So each device needs only one protocol", "To stop hackers reading the data"],
    e: "Layers split a complex job into manageable parts. Each layer only talks to the layers directly above and below it." },
  { hop: "internet", topic: "layers", q: "What is the order of the four TCP/IP layers, from the top (nearest the user) to the bottom?",
    o: ["Application, transport, internet, link", "Link, internet, transport, application", "Application, internet, transport, link", "Transport, application, link, internet"],
    e: "From the top: application (the protocols apps use), transport (TCP), internet (IP addressing and routing) and link (the physical network)." },
  { hop: "internet", topic: "layers", q: "Which TCP/IP layer deals with sending data over the physical network, such as Ethernet or Wi-Fi?",
    o: ["The link layer", "The application layer", "The transport layer", "The internet layer"],
    e: "The link layer handles the hardware connection: the NIC, cables or radio waves, using protocols such as Ethernet and Wi-Fi." },

  // --- The server -----------------------------------------------------------
  { hop: "server", topic: "protocols", tags: ["web"], q: "The browser asks the web server for a page. Which protocol is designed for this?",
    o: ["HTTP", "SMTP", "FTP", "IMAP"],
    e: "HTTP (Hypertext Transfer Protocol) is how browsers request web pages from web servers. HTTPS is the encrypted version." },
  { hop: "server", topic: "encryption", tags: ["web", "login"], q: "Why does the login page use HTTPS rather than HTTP?",
    o: ["HTTPS encrypts the data, so a password can't be read if it is intercepted", "HTTPS loads pages faster", "HTTPS doesn't need an IP address", "HTTPS works without DNS"],
    e: "HTTPS (HTTP Secure) encrypts everything sent between the browser and the server." },
  { hop: "server", topic: "encryption", tags: ["web", "login"], q: "The address starts https:// and the browser shows a padlock. What does that tell you?",
    o: ["Data between the browser and the server is encrypted", "The website is definitely honest and safe", "The page is stored on your own computer", "The server uses FTP"],
    e: "The padlock means the connection uses HTTPS, so data is encrypted on the way. It doesn't prove the site itself can be trusted." },
  { hop: "server", topic: "protocols", tags: ["send-mail"], q: "Which protocol sends the email from your device to the mail server?",
    o: ["SMTP", "IMAP", "POP", "HTTP"],
    e: "SMTP (Simple Mail Transfer Protocol) sends email. POP and IMAP are for collecting it." },
  { hop: "server", topic: "protocols", tags: ["send-mail"], q: "If the person you are emailing uses a different mail server, which protocol passes the email from one server to the other?",
    o: ["SMTP", "IMAP", "POP", "FTP"],
    e: "SMTP is used whenever email is sent: from your device to your mail server, and from one mail server to another." },
  { hop: "server", topic: "protocols", tags: ["read-mail"], q: "You read email on your phone and your laptop and want both to show the same messages and folders. Which protocol should you use?",
    o: ["IMAP", "POP", "SMTP", "FTP"],
    e: "IMAP keeps email on the server and keeps every device in sync. POP usually downloads messages to one device and removes them from the server." },
  { hop: "server", topic: "protocols", tags: ["read-mail"], q: "What does POP do?",
    o: ["Downloads email from the server to one device, usually removing it from the server", "Sends email to other people", "Keeps email on the server and syncs it between devices", "Transfers web pages"],
    e: "POP collects email and normally deletes it from the server, so it ends up on one device. IMAP leaves it on the server." },
  { hop: "server", topic: "protocols", tags: ["read-mail", "send-mail"], q: "Which two protocols are used to collect email from a mail server?",
    o: ["POP and IMAP", "SMTP and FTP", "HTTP and HTTPS", "TCP and IP"],
    e: "POP and IMAP retrieve email. SMTP is the one that sends it." },
  { hop: "server", topic: "protocols", tags: ["upload"], q: "You upload a large project file to the school's file server. Which protocol is designed for this?",
    o: ["FTP", "SMTP", "IMAP", "POP"],
    e: "FTP (File Transfer Protocol) transfers files between a client and a server, for example uploading coursework or a website's files." },
  { hop: "server", topic: "layers", tags: ["web", "upload", "send-mail"], q: "Which TCP/IP layer do HTTP, FTP and SMTP belong to?",
    o: ["The application layer", "The transport layer", "The internet layer", "The link layer"],
    e: "Application-layer protocols are the ones programs use directly: HTTP, HTTPS, FTP, SMTP, POP and IMAP." },
  { hop: "server", topic: "protocols", q: "What is a protocol?",
    o: ["A set of rules for how devices communicate", "A type of network cable", "The address of a device", "A program that blocks unwanted traffic"],
    e: "Protocols set out things like the format of the data, addressing and error checking. Both ends must use the same protocol to understand each other." },
  { hop: "server", topic: "models", tags: ["upload", "login"], q: "In a client–server network, what does the server do?",
    o: ["Provides services and resources, such as files and web pages, when clients request them", "Requests files from the other computers", "Connects devices on the LAN using MAC addresses", "Only stores its own user's files"],
    e: "Clients send requests and the server responds. Servers also usually handle security, user accounts and backups centrally." },
  { hop: "server", topic: "models", tags: ["upload", "login"], q: "Which is an advantage of a client–server network over peer-to-peer?",
    o: ["Files, security and backups can be managed centrally", "It is cheaper, because no server is needed", "It keeps working if the server fails", "Every computer has equal status"],
    e: "Central management makes it easier to control access, update software and back up data. But servers are expensive, and if one fails its clients lose access." },
  { hop: "server", topic: "models", tags: ["upload"], q: "In a peer-to-peer network…",
    o: ["all computers have equal status and share resources directly", "one central server controls everything", "computers cannot share files", "every device needs its own DNS server"],
    e: "Peer-to-peer is cheap and simple for small networks. There is no central server, so each computer shares its own files and resources." },
  { hop: "server", topic: "models", tags: ["upload"], q: "What is a disadvantage of a peer-to-peer network?",
    o: ["There is no central control of security and backups", "It needs an expensive server", "It can only have two computers", "It can't share printers"],
    e: "With no server, each user looks after their own files and backups, and security is harder to manage." },
  { hop: "server", topic: "cloud", tags: ["web", "video"], q: "The school pays a company to keep its website on that company's servers. What is this called?",
    o: ["Hosting", "Peer-to-peer", "Routing", "Switching"],
    e: "Web hosting means storing a website's files on a server connected to the internet, so anyone can visit it. The host provides the server and its connection." },
  { hop: "server", topic: "cloud", tags: ["cloud"], q: "Students save work to cloud storage. What does 'the cloud' mean?",
    o: ["Storage and services on remote servers, reached over the internet", "Storage on the device's own hard drive", "The school's Wi-Fi network", "Data kept inside the router"],
    e: "Cloud computing uses another organisation's servers, reached over the internet, to store files or run software." },
  { hop: "server", topic: "cloud", tags: ["cloud", "video"], q: "Which is an advantage of storing work in the cloud?",
    o: ["It can be opened from any device with an internet connection", "It works without an internet connection", "The school controls exactly where the data is kept", "It never costs anything"],
    e: "Pros: access from anywhere, backups handled by the provider and storage that can grow. Cons: it needs a connection, a third party holds the data and there may be ongoing costs." },
  { hop: "server", topic: "cloud", tags: ["cloud"], q: "Which is a disadvantage of using the cloud?",
    o: ["You need an internet connection to reach your files", "Files can be opened from anywhere", "The provider takes care of backups", "Storage can easily be increased"],
    e: "If the connection or the provider goes down, you can't reach your files. You also have to trust a third party with your data." },
  { hop: "server", topic: "perf", tags: ["video"], q: "The video keeps pausing to buffer. Which change would help most?",
    o: ["More bandwidth on the connection", "A longer domain name", "Switching from HTTPS to FTP", "A different MAC address"],
    e: "Video needs a lot of data every second. More bandwidth, or fewer people sharing it, lets the data arrive fast enough to play smoothly." },
];
BANK.forEach((q, i) => { q.id = `${q.hop}-${i}`; });

// ---------------------------------------------------------------------------
// Deliveries: each is one packet with its own device, route and server.
// ---------------------------------------------------------------------------
const DEVICES = {
  laptop: { label: "Laptop", noun: "laptop", icon: "laptop" },
  desktop: { label: "Desktop PC", short: "PC", noun: "PC", icon: "desktop" },
  phone: { label: "Phone", noun: "phone", icon: "phone" },
  tablet: { label: "Tablet", noun: "tablet", icon: "tablet" },
};
const NODE_TYPES = {
  wap: { label: "Access point", short: "WAP", icon: "wifi", tag: "Wireless access point", to: "the access point" },
  switch: { label: "Switch", icon: "switch", tag: "Switch", to: "the switch" },
  router: { label: "Router", icon: "router", tag: "Router", to: "the router" },
  dns: { label: "DNS server", short: "DNS", icon: "dns", tag: "DNS server", to: "the DNS server" },
  internet: { label: "Internet", icon: "globe", tag: "The internet", to: "the internet" },
};
const MISSIONS = [
  { id: "web", title: "Open the school website", brief: "Your laptop asks the school's web server for its home page, over Wi-Fi.",
    device: "laptop", link: "wifi", dns: true, proto: "HTTPS", data: "Request for the home page",
    domain: "www.greenfield.sch.uk", ip: "203.0.113.40", server: { label: "Web server", short: "Server", icon: "server" }, focus: ["web"] },
  { id: "upload", title: "Upload your coursework", brief: "A PC in the IT room sends a large project file to the school's file server.",
    device: "desktop", link: "wired", dns: true, proto: "FTP", data: "coursework.zip (18 MB)",
    domain: "files.greenfield.sch.uk", ip: "203.0.113.52", server: { label: "File server", short: "Server", icon: "server" }, focus: ["upload"] },
  { id: "send-mail", title: "Email your teacher", brief: "Your laptop sends a question about homework to the school's mail server.",
    device: "laptop", link: "wired", dns: true, proto: "SMTP", data: "Email: “Question about homework”",
    domain: "mail.greenfield.sch.uk", ip: "203.0.113.25", server: { label: "Mail server", short: "Mail", icon: "mail" }, focus: ["send-mail"] },
  { id: "read-mail", title: "Check your inbox", brief: "Your phone collects new messages. It looked up the server earlier, so no DNS lookup is needed.",
    device: "phone", link: "wifi", dns: false, proto: "IMAP", data: "Request for new emails",
    domain: "mail.greenfield.sch.uk", ip: "203.0.113.25", server: { label: "Mail server", short: "Mail", icon: "mail" }, focus: ["read-mail"] },
  { id: "cloud", title: "Save homework to the cloud", brief: "A tablet saves a document to cloud storage run by another company.",
    device: "tablet", link: "wifi", dns: true, proto: "HTTPS", data: "homework.docx (240 KB)",
    domain: "drive.example.com", ip: "198.51.100.23", server: { label: "Cloud server", short: "Cloud", icon: "cloud" }, focus: ["cloud"] },
  { id: "login", title: "Log in to a revision site", brief: "A PC sends your username and password to a revision website. It visited earlier, so the address is cached.",
    device: "desktop", link: "wired", dns: false, proto: "HTTPS", data: "Username and password",
    domain: "revise.example.com", ip: "198.51.100.17", server: { label: "Web server", short: "Server", icon: "server" }, focus: ["login"] },
  { id: "video", title: "Stream a revision video", brief: "Your laptop requests a video from a video-sharing site, over Wi-Fi.",
    device: "laptop", link: "wifi", dns: true, proto: "HTTPS", data: "Request for a video",
    domain: "video.example.com", ip: "198.51.100.88", server: { label: "Video server", short: "Video", icon: "video" }, focus: ["video"] },
];

function buildRoute(m) {
  const dev = DEVICES[m.device];
  const nodes = [{ hop: "device", label: dev.label, short: dev.short || dev.label, icon: dev.icon, tag: `${dev.label} · NIC` }];
  const add = (hop, media) => nodes.push({ hop, media, short: NODE_TYPES[hop].label, ...NODE_TYPES[hop] });
  add(m.link === "wifi" ? "wap" : "switch", m.link === "wifi" ? "radio" : "copper");
  add("router", "copper");
  if (m.dns) add("dns", "fibre");
  add("internet", "fibre");
  nodes.push({ hop: "server", media: "fibre", label: m.server.label, short: m.server.short, icon: m.server.icon, tag: m.server.label, to: `the ${m.server.label.toLowerCase()}` });
  return nodes;
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
let s = null;

function loadRecent() {
  try { const v = JSON.parse(localStorage.getItem(RECENT_KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
}
function saveRecent(ids) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(-45))); } catch {}
}

function pickMissions() {
  let chosen;
  do chosen = shuffle(MISSIONS).slice(0, RULES.deliveries);
  while (!chosen.some(m => m.link === "wifi") || !chosen.some(m => m.link === "wired"));
  return chosen;
}

function newRun() {
  const missions = pickMissions();
  return {
    missions, status: missions.map(() => "waiting"), delivery: 0, route: [], hopIdx: 0,
    lives: RULES.lives, score: 0, mistakes: 0, delivered: 0, clean: 0, log: [],
    used: new Set(), recent: new Set(loadRecent()), q: null, answered: true, over: false, won: false, record: false,
    srcIp: `192.168.1.${randInt(20, 199)}`, resolved: false, packetMode: "jump", playing: false,
  };
}

const mission = () => s.missions[s.delivery];
const node = () => s.route[s.hopIdx];
// Fills in this delivery's device, and keeps "Wi-Fi" from breaking across two lines.
const fill = text => text.replaceAll("{device}", DEVICES[mission().device].noun).replaceAll("Wi-Fi", "Wi\u2011Fi");
const prefer = (list, test) => { const better = list.filter(test); return better.length ? better : list; };

// Draws a fresh question for this hop: not yet asked this run, suited to this delivery, and
// preferably not one asked in the last run or two.
function drawQuestion(hop) {
  const m = mission();
  const fits = q => q.hop === hop && (!q.link || q.link === m.link) && q !== s.q;
  let pool = BANK.filter(q => fits(q) && !s.used.has(q.id));
  if (!pool.length) pool = BANK.filter(fits);
  if (hop === "server") pool = prefer(pool, q => q.tags?.some(t => m.focus.includes(t)));
  pool = prefer(pool, q => !s.recent.has(q.id));
  return pick(pool);
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------
function updateHud() {
  $("score").textContent = fmtNum(s.score);
  $("delivery").textContent = `${s.delivery + 1}/${s.missions.length}`;
  $("hop").textContent = `${Math.min(s.hopIdx + 1, s.route.length)}/${s.route.length}`;
  $("hearts").innerHTML = Array.from({ length: RULES.lives }, (_, i) =>
    `<span class="pp-heart${i < s.lives ? " is-full" : ""}">${ppIcon("heart", 16)}</span>`).join("");
  $("hearts").setAttribute("aria-label", `${s.lives} of ${RULES.lives} lives left`);
}

function renderMission() {
  const m = mission(), dev = DEVICES[m.device];
  $("m-eyebrow").textContent = `Delivery ${s.delivery + 1} of ${s.missions.length} · ${m.link === "wifi" ? "Wi-Fi" : "Wired"}`;
  $("m-title").textContent = m.title;
  $("m-brief").textContent = m.brief;
  $("h-from").textContent = `${dev.label} · ${s.srcIp}`;
  $("h-data").textContent = m.data;
  renderDestination();
}

function renderDestination() {
  const m = mission();
  const known = !m.dns || s.resolved;
  $("h-to").innerHTML = `${escapeHtml(m.domain)} <span class="pp-header__ip${known ? "" : " is-unknown"}">${known
    ? `${m.ip}${m.dns ? "" : " (cached)"}` : "IP address not known yet"}</span>`;
}

function renderRoute() {
  const route = $("route");
  route.style.setProperty("--n", s.route.length);
  const delivered = s.packetMode === "deliver";
  route.innerHTML = s.route.map((n, i) => {
    let state = i < s.hopIdx ? "done" : i === s.hopIdx ? "current" : "next";
    if (i === s.hopIdx && delivered) state = "delivered";
    if (i === s.hopIdx && s.over && !s.won) state = "failed";
    const said = { done: "passed", current: "the packet is here", next: "not reached yet", delivered: "delivered", failed: "the packet was lost here" }[state];
    const mark = state === "done" || state === "delivered" ? icon("check", 11) : state === "failed" ? ppIcon("x", 11) : "";
    return `<li class="pp-node is-${state}" data-media="${n.media || ""}"${i === s.hopIdx ? ' aria-current="step"' : ""}>
      <span class="pp-node__tile">${ppIcon(n.icon, 22)}${mark ? `<span class="pp-node__mark">${mark}</span>` : ""}</span>
      <span class="pp-node__label"><span class="pp-node__long">${escapeHtml(n.label)}<span class="sr-only">: ${said}</span></span><span class="pp-node__short" aria-hidden="true">${escapeHtml(n.short)}</span></span>
    </li>`;
  }).join("");
}

// Moves the packet chip above the current hop ("move" animates, "jump" doesn't), or into the
// server once it has been delivered.
function placePacket(mode = "move", instant = false) {
  const pk = $("packet");
  const tile = $("route").children[s.hopIdx]?.querySelector(".pp-node__tile");
  if (!tile) return;
  s.packetMode = mode === "move" ? "jump" : mode;
  const wrap = $("route-wrap").getBoundingClientRect(), r = tile.getBoundingClientRect();
  const x = r.left - wrap.left + r.width / 2 - pk.offsetWidth / 2;
  const deliver = mode === "deliver";
  const y = deliver ? r.top - wrap.top + r.height / 2 - pk.offsetHeight / 2 : r.top - wrap.top - pk.offsetHeight - 8;
  const still = instant || mode === "jump";
  pk.classList.toggle("no-anim", still);
  pk.classList.toggle("is-delivered", deliver);
  pk.classList.remove("is-dropped");
  if (mode === "move") { pk.classList.remove("is-hopping"); void pk.offsetWidth; pk.classList.add("is-hopping"); }
  pk.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)${deliver ? " scale(0.4)" : ""}`;
  if (still) { void pk.offsetWidth; pk.classList.remove("no-anim"); }
}

function dropPacket() {
  const pk = $("packet");
  pk.classList.remove("is-dropped", "is-hopping");
  void pk.offsetWidth;
  pk.classList.add("is-dropped");
}

const RUN_STATUS = {
  waiting: { text: "Waiting", cls: "", glyph: "dot" },
  transit: { text: "In transit", cls: "badge--accent", glyph: "packet" },
  delivered: { text: "Delivered", cls: "badge--success", glyph: "check" },
  clean: { text: "Delivered clean", cls: "badge--success", glyph: "star" },
  lost: { text: "Lost", cls: "badge--danger", glyph: "x" },
};

function renderRunList() {
  $("run-list").innerHTML = s.missions.map((m, i) => {
    const st = RUN_STATUS[s.status[i]];
    const hops = buildRoute(m).length;
    return `<li class="pp-run__item is-${s.status[i]}"${i === s.delivery && !s.over ? ' aria-current="step"' : ""}>
      <span class="pp-run__icon">${ppIcon(DEVICES[m.device].icon, 16)}</span>
      <div class="pp-run__main">
        <div class="pp-run__title">${escapeHtml(m.title)}</div>
        <div class="pp-run__meta">${hops} hops · ${m.link === "wifi" ? "Wi-Fi" : "Wired"}</div>
        <span class="badge ${st.cls} pp-run__status">${ppIcon(st.glyph, 11)}${st.text}</span>
      </div>
    </li>`;
  }).join("");
}

function setNext(label, glyph = "arrow") {
  const b = $("next");
  b.innerHTML = `${escapeHtml(label)}${glyph ? icon(glyph, 16) : ""}`;
  b.classList.remove("hidden");
}

function feedback(ok, title, body, extras = []) {
  showFeedback($("feedback"), ok, `<div class="pp-fb">
    <span class="pp-fb__icon">${ok ? icon("check", 16) : ppIcon("x", 16)}</span>
    <div class="pp-fb__main">
      <div class="pp-fb__title">${title}</div>
      <p class="pp-fb__text">${body}</p>
      ${extras.length ? `<div class="pp-fb__extras">${extras.join("")}</div>` : ""}
    </div>
  </div>`);
}
const chip = (text, cls = "badge--accent") => `<span class="badge ${cls}">${text}</span>`;

// ---------------------------------------------------------------------------
// The flow of a run
// ---------------------------------------------------------------------------
function prepare() {
  s = newRun();
  s.route = buildRoute(mission());
  renderMission();
  renderRoute();
  updateHud();
  placePacket("jump");
}

function start() {
  if (!s || s.playing || s.over) prepare();
  s.playing = true;
  Arcade.combo = 0;
  $("overlay").classList.add("hidden");
  $("intro").classList.add("hidden");
  $("results").classList.add("hidden");
  $("play").classList.remove("hidden");
  loadDelivery(0);
}

function loadDelivery(i) {
  s.delivery = i;
  s.route = buildRoute(mission());
  s.hopIdx = 0;
  s.mistakes = 0;
  s.resolved = false;
  s.status[i] = "transit";
  s.packetMode = "jump";
  renderMission();
  renderRoute();
  placePacket("jump");
  renderRunList();
  askQuestion();
  frameQuestion();
}

function askQuestion() {
  cancelScroll();
  const n = node();
  const q = drawQuestion(n.hop);
  s.q = q;
  s.used.add(q.id);
  s.answered = false;
  $("q-tag").textContent = `1.3 · ${n.tag}`;
  $("q-topic").textContent = TOPIC_INFO[q.topic].name;
  $("q-text").textContent = fill(q.q);
  const options = shuffle(q.o.map((text, i) => ({ text: fill(text), correct: i === 0 })));
  $("options").innerHTML = options.map((o, i) =>
    `<button type="button" class="option pp-option" data-correct="${o.correct}" aria-keyshortcuts="${i + 1}"><span class="kbd">${i + 1}</span><span class="pp-option__text">${escapeHtml(o.text)}</span></button>`).join("");
  hideFeedback($("feedback"));
  $("next").classList.add("hidden");
  updateHud();
  $("q-text").focus({ preventScroll: true });
}

function answer(btn) {
  if (!s || s.answered || s.over || !s.playing) return;
  s.answered = true;
  const ok = btn.dataset.correct === "true";
  const q = s.q, n = node();
  const buttons = [...$("options").children];
  const right = buttons.find(b => b.dataset.correct === "true");
  buttons.forEach(b => { b.disabled = true; });
  right.classList.add("correct");
  s.log.push({ ok, topic: q.topic, text: fill(q.q), answer: fill(q.o[0]), e: fill(q.e), hop: n.tag });
  if (ok) onRight(btn, n, q); else onWrong(btn, n, q);
  updateHud();
  renderRunList();
  $("next").focus({ preventScroll: true });
  // Let the player see the packet move on (or drop) before scrolling down to the explanation.
  const watching = !reducedMotion() && inView($("route-wrap"));
  cancelScroll();
  scrollTimer = setTimeout(() => keepInView($("next")), watching ? 650 : 0);
}

function onRight(btn, n, q) {
  s.score += RULES.hop;
  Arcade.hit(5, btn);
  const m = mission();
  const pts = chip(`+${RULES.hop} points`);
  if (s.hopIdx < s.route.length - 1) {
    let title = `Correct. Packet forwarded to ${s.route[s.hopIdx + 1].to}.`;
    if (n.hop === "dns") { s.resolved = true; renderDestination(); title = `Correct. DNS found the IP address: ${m.ip}.`; }
    s.hopIdx++;
    renderRoute();
    placePacket("move");
    feedback(true, title, escapeHtml(fill(q.e)), [pts]);
    setNext("Next hop");
    return;
  }
  // The last hop: the packet has arrived.
  const clean = s.mistakes === 0;
  const extras = [pts, chip(`+${RULES.delivery} delivered`, "badge--success")];
  s.score += RULES.delivery;
  s.delivered++;
  if (clean) {
    s.clean++;
    s.score += RULES.clean;
    extras.push(chip(`+${RULES.clean} clean delivery`, "badge--success"));
    if (s.lives < RULES.lives) { s.lives++; extras.push(chip("+1 life", "badge--success")); }
    Arcade.unlock("packet-pro");
  }
  Arcade.stat("network-packets");
  s.status[s.delivery] = clean ? "clean" : "delivered";
  placePacket("deliver");
  renderRoute();
  const last = s.delivery === s.missions.length - 1;
  if (last) {
    const bonus = s.lives * RULES.life;
    s.score += bonus;
    extras.push(chip(`+${bonus} for ${s.lives} ${s.lives === 1 ? "life" : "lives"} left`, "badge--success"));
  }
  feedback(true, `Correct. Packet delivered to ${n.to} using ${m.proto}.`, escapeHtml(fill(q.e)), extras);
  if (last) { endRun(true); setNext("See results"); }
  else setNext("Next delivery");
}

function onWrong(btn, n, q) {
  btn.classList.add("wrong");
  s.lives--;
  s.mistakes++;
  Arcade.miss($("route").children[s.hopIdx]?.querySelector(".pp-node__tile"));
  dropPacket();
  const body = `The answer is <b>${escapeHtml(fill(q.o[0]))}</b>. ${escapeHtml(fill(q.e))}`;
  if (s.lives <= 0) {
    s.status[s.delivery] = "lost";
    endRun(false);
    renderRoute();
    feedback(false, "Not quite. The packet was dropped and you're out of lives.", body);
    setNext("See results");
  } else {
    feedback(false, "Not quite. The packet was dropped.", body, [chip(`${s.lives} ${s.lives === 1 ? "life" : "lives"} left`, "badge--danger"), `<span class="pp-fb__note">Lost packets are sent again: answer a new question to resend it.</span>`]);
    setNext("Resend packet", "");
  }
}

function endRun(won) {
  s.over = true;
  s.won = won;
  const prev = Profile.get().games[GAME_ID];
  const firstTime = !prev || (!prev.plays && !prev.best);
  const { record } = Arcade.finish(GAME_ID, s.score, { xp: s.delivered * 10 });
  s.record = record;
  const celebrated = record && !firstTime;
  if (!celebrated) Sfx.play(won ? "win" : "lose");
  if (won && s.mistakes === 0 && s.log.every(l => l.ok) && !celebrated) confetti();
  $("best").textContent = fmtNum(getBest(GAME_ID));
  saveRecent([...loadRecent().filter(id => !s.used.has(id)), ...s.used]);
}

function next() {
  if (!s || !s.answered) return;
  if (s.over) return showResults();
  if (s.packetMode === "deliver") return loadDelivery(s.delivery + 1);
  askQuestion();
  frameQuestion();
}

function showResults() {
  cancelScroll();
  s.playing = false;
  $("play").classList.add("hidden");
  $("results").classList.remove("hidden");
  const right = s.log.filter(l => l.ok).length, total = s.log.length;
  const pct = total ? Math.round(right / total * 100) : 0;
  const perfect = s.won && right === total;
  $("res-title").textContent = perfect ? "Perfect run" : s.won ? "All packets delivered" : "Out of lives";
  $("res-sub").textContent = `You delivered ${s.delivered} of ${s.missions.length} packets and answered ${right} of ${total} questions correctly.`;
  const stat = (label, meta, value, glyph, tone = "") =>
    `<div class="stat${tone ? ` stat--${tone}` : ""}"><div class="stat__label">${glyph}${label}</div><div class="stat__meta">${meta}</div><div class="stat__value">${value}</div></div>`;
  $("res-stats").innerHTML = [
    stat("Score", s.record ? "New personal best" : `Best ${fmtNum(getBest(GAME_ID))}`, fmtNum(s.score), icon("trophy")),
    stat("Deliveries", `${s.clean} clean`, `${s.delivered}/${s.missions.length}`, ppIcon("packet"), s.won ? "success" : ""),
    stat("Accuracy", `${right} of ${total} correct`, `${pct}%`, icon("check"), pct >= 80 ? "success" : pct >= 50 ? "warning" : "danger"),
  ].join("");

  const missed = s.log.filter(l => !l.ok);
  const byTopic = {};
  missed.forEach(l => { byTopic[l.topic] = (byTopic[l.topic] || 0) + 1; });
  const topics = Object.keys(byTopic).sort((a, b) => byTopic[b] - byTopic[a]);
  $("res-topics").innerHTML = topics.length
    ? topics.map(t => `<div class="item pp-topic"><div class="item__main">
        <div class="item__title">${escapeHtml(TOPIC_INFO[t].name)} <span class="badge badge--danger">${ppIcon("x", 11)}${byTopic[t]} missed</span></div>
        <div class="pp-topic__note">${escapeHtml(TOPIC_INFO[t].note)}</div></div></div>`).join("")
    : `<div class="item pp-topic"><span class="pp-topic__ok">${icon("check", 16)}</span><div class="item__main">
        <div class="item__title">Nothing to revise this time</div>
        <div class="pp-topic__note">You answered every question correctly. Play again for a new set of questions.</div></div></div>`;
  $("res-review-wrap").classList.toggle("hidden", !missed.length);
  $("res-review").innerHTML = missed.map(l => `<div class="item pp-review"><div class="item__main">
      <div class="pp-review__hop">${escapeHtml(l.hop)}</div>
      <div class="item__title">${escapeHtml(l.text)}</div>
      <div class="pp-review__answer">${icon("check", 14)}<span>${escapeHtml(l.answer)}</span></div>
      <div class="pp-topic__note">${escapeHtml(l.e)}</div></div></div>`).join("");
  $("res-title").focus({ preventScroll: true });
  keepInView($("results"), true);
}

// ---------------------------------------------------------------------------
// Scrolling: keep the route and the question on screen together where we can.
// ---------------------------------------------------------------------------
let scrollTimer = 0;
const cancelScroll = () => clearTimeout(scrollTimer);
function inView(el) {
  const r = el.getBoundingClientRect();
  return r.top >= topOffset() - 8 && r.bottom <= innerHeight;
}
// On narrow screens the sidebar becomes a sticky bar across the top, which covers the page.
function topOffset() {
  const bar = document.querySelector(".sidebar");
  if (!bar || getComputedStyle(bar).position !== "sticky") return 16;
  const r = bar.getBoundingClientRect();
  return r.width >= innerWidth * 0.9 && r.height < innerHeight / 2 ? r.height + 8 : 16;
}
function scrollToY(y) {
  window.scrollTo({ top: Math.max(0, y), behavior: reducedMotion() ? "auto" : "smooth" });
}
// Frames a new question: the whole question card always, with as much above it as fits: the
// whole stage if possible, otherwise the route and the packet. Scrolls as little as it can.
function frameQuestion() {
  const off = topOffset(), bottom = innerHeight - 12;
  const qc = $("q-card").getBoundingClientRect();
  const tops = [$("stage").getBoundingClientRect().top, $("route-wrap").getBoundingClientRect().top + 8, qc.top];
  const top = tops.find(t => qc.bottom - t <= bottom - off);
  if (top === undefined) return scrollToY(scrollY + qc.top - off);
  let delta = qc.bottom > bottom ? qc.bottom - bottom : 0;
  if (top - delta < off) delta = top - off;
  if (Math.abs(delta) > 4) scrollToY(scrollY + delta);
}
function keepInView(el, alignTop = false) {
  const r = el.getBoundingClientRect(), top = topOffset();
  if (alignTop ? (r.top < top || r.top > innerHeight * 0.75) : (r.bottom > innerHeight - 12 || r.top < top)) {
    scrollToY(alignTop ? scrollY + r.top - top : scrollY + r.bottom - innerHeight + 24);
  }
}

// ---------------------------------------------------------------------------
// Wiring
// ---------------------------------------------------------------------------
$("packet-body").innerHTML = ppIcon("packet", 16);
document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = ppIcon(el.dataset.icon, 18); });
$("topic-chips").innerHTML = Object.values(TOPIC_INFO).map(t => `<li class="pp-chip">${escapeHtml(t.name)}</li>`).join("");
$("best").textContent = fmtNum(getBest(GAME_ID));
$("rule-score").textContent = `${RULES.hop} points per hop and ${RULES.delivery} per delivery, plus ${RULES.clean} for a clean one. Deliver all ${RULES.deliveries === 4 ? "four" : RULES.deliveries} for ${RULES.life} more per life left.`;

$("start").onclick = start;
$("again").onclick = start;
$("next").onclick = next;
$("options").onclick = e => { const b = e.target.closest(".option"); if (b && !b.disabled) answer(b); };
document.addEventListener("keydown", e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  if (e.target.closest("input, textarea, select, [contenteditable]")) return;
  const onControl = e.target.closest("button, a, summary");
  if (!$("overlay").classList.contains("hidden")) {
    if (e.key === "Enter" && !onControl) { e.preventDefault(); start(); }
    return;
  }
  if (!s?.playing) return;
  const n = Number(e.key);
  const options = [...$("options").children];
  if (n >= 1 && n <= options.length && !s.answered) { e.preventDefault(); answer(options[n - 1]); }
  else if (e.key === "Enter" && s.answered && !onControl) { e.preventDefault(); next(); }
});
let resizeTimer = 0;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (s) placePacket(s.packetMode === "deliver" ? "deliver" : "jump", true); }, 80);
});

prepare();

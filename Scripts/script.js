const people = ['Ale', 'Tony', 'Sid'];
const colours = {
  Ale: 'red',
  Tony: 'green',
  Sid: 'blue'
};

const spots = [
  { x: 0, y: 0, w: 102, h: 79 },
  { x: 102, y: 0, w: 98, h: 79 },
  { x: 0, y: 79, w: 102, h: 65 },
  { x: 102, y: 79, w: 98, h: 65 },
  { x: 0, y: 144, w: 102, h: 104 },
  { x: 102, y: 144, w: 98, h: 104 }
];

const pieces = [
  {
    owner: 'Ale',
    spot: 0,
    name: 'Piece A',
    description: 'Looks like the top, left side maybe?',
    where: 'Try the tall glass case in the middle of the room'
  },
  {
    owner: 'Ale',
    spot: 5,
    name: 'Piece B',
    description: 'Flat bit, probably the bottom right?',
    where: 'Have a look near the table by the far wall'
  },
  {
    owner: 'Tony',
    spot: 1,
    name: 'Piece C',
    description: 'Top edge, right side maybe?',
    where: 'Check the case of pots at the back'
  },
  {
    owner: 'Tony',
    spot: 2,
    name: 'Piece D',
    description: 'Has a left eye possibly?',
    where: 'Try looking in the case by the entrance'
  },
  {
    owner: 'Sid',
    spot: 3,
    name: 'Piece E',
    description: 'Another eye, maybe right side?',
    where: 'Try the case by the window'
  },
  {
    owner: 'Sid',
    spot: 4,
    name: 'Piece F',
    description: 'Near the bottom on the left perhaps?',
    where: 'Look on the bottom shelf of the case in the far right'
  }
];

const answers = ['Cooking', 'Storing food', 'Holding ashes', 'Offering to the gods'];
const realAnswer = 'Holding ashes';

const earlierGroups = [
  { group: 'Museum Keeper', answer: 'Holding ashes', agrees: 4 },
  { group: 'Year 5 class', answer: 'Storing food', agrees: 2 },
  { group: 'Henry & Joe', answer: 'Holding ashes', agrees: 3 },
  { group: 'Will & Molly', answer: 'Offering to the gods', agrees: 1 }
];

let view = 'visit';
let stage = 'join';
let joined = [];
let found = [];
let sent = [];
let placed = [];
let picked = null;
let turn = 0;
let votes = {};
let message = '';
let saved = null;
let ourAgrees = 0;
let agreed = [];

function showView(v) {
  view = v;
  render();
}

function join(name) {
  joined.push(name);
  if (joined.length == 3) {
    stage = 'find';
  }
  render();
}

function findPiece(i) {
  found.push(i);
  if (found.length == 6) {
    stage = 'build';
  }
  render();
}

function sendPiece(i) {
  sent.push(i);
  render();
}

function pickPiece(i) {
  picked = i;
  message = '';
  render();
}

function placePiece(spot) {
  if (picked == null) {
    message = people[turn] + ', pick a piece from the tray first';
  } else if (pieces[picked].spot == spot) {
    placed.push(picked);
    picked = null;
    message = '';
    if (placed.length == 6) {
      stage = 'vote';
    } else {
      turn = turn + 1;
      if (turn > 2) {
        turn = 0;
      }
    }
  } else {
    message = "Doesn't fit there, have another go (ask the others what they think)";
  }
  render();
}

function vote(name, answer) {
  votes[name] = answer;

  let numberOfVotes = 0;
  for (let person in votes) {
    numberOfVotes++;
  }
  if (numberOfVotes == 3) {
    stage = 'reveal';
  }
  render();
}

function groupAnswer() {
  let counts = {};
  for (let i = 0; i < people.length; i++) {
    let theirVote = votes[people[i]];
    if (counts[theirVote] == undefined) {
      counts[theirVote] = 1;
    } else {
      counts[theirVote] = counts[theirVote] + 1;
    }
  }

  let best = votes[people[0]];
  for (let answer in counts) {
    if (counts[answer] > counts[best]) {
      best = answer;
    }
  }
  return best;
}

function leaveOnTable() {
  saved = groupAnswer();
  stage = 'done';
  render();
}

function agree(i) {
  if (i == -1) {
    ourAgrees++;
  } else {
    earlierGroups[i].agrees++;
  }
  agreed.push(i);
  render();
}

function potBit(spot, scale) {
  let s = spots[spot];
  let width = s.w * scale;
  let height = s.h * scale;
  let imageWidth = 200 * scale;
  let imageHeight = 248 * scale;
  let left = s.x * scale;
  let top = s.y * scale;

  return `<div class="pot-bit" style="width:${width}px; height:${height}px;
    background-size:${imageWidth}px ${imageHeight}px; background-position:-${left}px -${top}px;"></div>`;
}

function drawPot(full) {
  let html = '<div class="pot-grid">';

  for (let i = 0; i < spots.length; i++) {
    let done = false;
    if (full == true) {
      done = true;
    }
    for (let j = 0; j < placed.length; j++) {
      if (pieces[placed[j]].spot == i) {
        done = true;
      }
    }

    if (done) {
      html += potBit(i, 1);
    } else {
      html += `<div class="empty-spot" style="width:${spots[i].w}px; height:${spots[i].h}px;" onclick="placePiece(${i})"></div>`;
    }
  }

  html += '</div>';
  return html;
}

function foundCount(name) {
  let count = 0;
  for (let i = 0; i < pieces.length; i++) {
    if (pieces[i].owner == name && found.includes(i)) {
      count++;
    }
  }
  return count;
}

function drawTable() {
  let html = '';

  if (stage == 'join') {
    html += `<h3>Welcome!</h3>
      <p class="intro">A pot from the museum has been broken into pieces and hidden round the gallery.
      Your group's job is to find the pieces, put the pot back together on this table and work out what it was used for.</p>`;
    html += '<h3>Scan to join</h3>';
    html += '<img class="qr-code" src="Images/qrCode.png" alt="QR code to join the table">';

    if (joined.length == 0) {
      html += '<p>Joined: nobody yet</p>';
    } else {
      html += '<p>Joined: ' + joined.join(', ') + '</p>';
    }
  }

  if (stage == 'find') {
    html += '<h3>Find the pieces</h3>';
    html += '<p>' + found.length + '/6 found. Each phone has its own descriptions so talk to each other</p>';
  }

  if (stage == 'build') {
    let whoseGo = people[turn];
    html += '<h3>Put the pot back together</h3>';
    html += `<p><b style="color:${colours[whoseGo]}">${whoseGo}'s turn.</b> Pick any piece then click where it goes</p>`;

    html += '<div class="tray-div">';
    for (let j = 0; j < sent.length; j++) {
      let i = sent[j];
      if (!placed.includes(i)) {
        let pickedClass = '';
        if (picked == i) {
          pickedClass = 'picked';
        }
        html += `<div class="tray-piece ${pickedClass}" onclick="pickPiece(${i})">
          ${potBit(pieces[i].spot, 0.4)}${pieces[i].name}</div>`;
      }
    }
    html += '</div>';
  }

  if (stage == 'vote') {
    let numberOfVotes = 0;
    for (let person in votes) {
      numberOfVotes++;
    }
    html += '<h3>What was it used for?</h3>';
    html += '<p>Vote on your phones, nobody sees the votes until everyone has voted</p>';
    html += '<p>Voted: ' + numberOfVotes + '/3</p>';
  }

  if (stage == 'reveal' || stage == 'done') {
    html += '<h3>Votes</h3>';
    for (let i = 0; i < people.length; i++) {
      html += '<p>' + people[i] + ': ' + votes[people[i]] + '</p>';
    }
    html += '<p><b>Group answer: ' + groupAnswer() + '</b></p>';
    html += `<div class="museum-keeper-div"><b>Museum Keeper:</b> This is a Roman face pot from Margidunum.
      Pots like this were often used to hold the ashes of the dead. Answer: ${realAnswer}</div>`;

    if (stage == 'reveal') {
      html += '<button type="button" onclick="leaveOnTable()">Leave our answer on the table</button>';
    } else {
      html += '<p>Your answer is on the table for the next visitors. Click "Next week" at the top to see it</p>';
    }
  }

  if (message != '') {
    html += '<p class="message">' + message + '</p>';
  }

  return `<div class="table-div">
    <h2>Shared table</h2>
    <div class="table-inside-div">
      <div>${drawPot(false)}<p>${placed.length}/6 placed</p></div>
      <div class="table-right">${html}</div>
    </div>
  </div>`;
}

function pieceCard(i) {
  return `<div class="piece-div">${potBit(pieces[i].spot, 0.4)}<b>${pieces[i].name}</b>
    <p class="description">${pieces[i].description}</p></div>`;
}

function drawPhone(name) {
  let html = '';

  let mine = [];
  for (let i = 0; i < pieces.length; i++) {
    if (pieces[i].owner == name) {
      mine.push(i);
    }
  }

  if (!joined.includes(name)) {
    html += `<p class="intro">Rebuild a broken pot with your group. You'll each find 2 pieces in the gallery,
      put them together on the table and guess what the pot was for.</p>
      <button type="button" onclick="join('${name}')">Scan QR code</button>`;
  } else if (stage == 'join') {
    html += '<p>Waiting for everyone...</p>';
  } else if (stage == 'find') {
    html += '<div class="progress-div">';
    for (let i = 0; i < people.length; i++) {
      let p = people[i];
      if (p != name) {
        html += `<p><b style="color:${colours[p]}">${p}</b> has found ${foundCount(p)}/2</p>`;
      }
    }
    html += '</div>';

    for (let j = 0; j < mine.length; j++) {
      let i = mine[j];
      if (found.includes(i)) {
        html += pieceCard(i);
      } else {
        html += `<div class="piece-div"><b>Fragment not found yet</b>
          <p class="small-text">${pieces[i].where}, scan the QR code</p>
          <button type="button" onclick="findPiece(${i})">Scan label</button></div>`;
      }
    }
  } else if (stage == 'build') {
    if (people[turn] == name) {
      html += '<p class="your-turn">Your turn!</p>';
    }
    for (let j = 0; j < mine.length; j++) {
      let i = mine[j];
      html += pieceCard(i);
      if (placed.includes(i)) {
        html += '<p>On the pot</p>';
      } else if (sent.includes(i)) {
        html += '<p>Sent</p>';
      } else {
        html += `<button type="button" onclick="sendPiece(${i})">Send to table</button>`;
      }
    }
  } else if (stage == 'vote') {
    if (votes[name]) {
      html += '<p>You voted: ' + votes[name] + '</p>';
      html += '<p>Waiting for the others...</p>';
    } else {
      html += '<p>What was the pot used for?</p>';
      for (let i = 0; i < answers.length; i++) {
        html += `<button type="button" class="vote-button" onclick="vote('${name}', '${answers[i]}')">${answers[i]}</button>`;
      }
    }
  } else {
    html += '<p>Your group said: ' + groupAnswer() + '</p>';
  }

  return `<div class="phone-div" style="border-color:${colours[name]}">
    <div class="phone-top" style="background:${colours[name]}">${name}'s phone</div>
    <div class="phone-body">${html}</div>
  </div>`;
}

function drawNextWeek() {
  let html = '';

  if (saved != null) {
    let disabled = '';
    if (agreed.includes(-1)) {
      disabled = 'disabled';
    }
    html += `<div class="shelf-item"><b>Ale, Tony & Sid</b> (new)<br>Answer: ${saved}<br>
      ${ourAgrees} agree <button type="button" onclick="agree(-1)" ${disabled}>Agree</button></div>`;
  }

  for (let i = 0; i < earlierGroups.length; i++) {
    let g = earlierGroups[i];
    let disabled = '';
    if (agreed.includes(i)) {
      disabled = 'disabled';
    }
    html += `<div class="shelf-item"><b>${g.group}</b><br>Answer: ${g.answer}<br>
      ${g.agrees} agree <button type="button" onclick="agree(${i})" ${disabled}>Agree</button></div>`;
  }

  return `<div class="table-div">
    <h2>Table - a week later</h2>
    <div class="table-inside-div">
      <div>${drawPot(true)}</div>
      <div><p>What other groups thought:</p>${html}</div>
    </div>
  </div>`;
}

function render() {
  let content = document.getElementById('content');

  if (view == 'shelf') {
    content.innerHTML = drawNextWeek();
  } else {
    let phones = '';
    for (let i = 0; i < people.length; i++) {
      phones += drawPhone(people[i]);
    }
    content.innerHTML = drawTable() + '<div class="phones-div">' + phones + '</div>';
  }
}

render();

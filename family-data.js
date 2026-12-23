// Family games: every word the family sees. "Grown-up" can be a parent, grandparent, aunt or anyone who cares.
const FAMILY = [
  { id: 'rescue', n: 'Two-hand rescue', cover: 'rescue', time: '3 minutes', who: 'Two people, one phone', down: 0, line: 'Each person lifts one side. You can only win if you talk.', learn: 'Balance, slope and speed' },
  { id: 'human', n: 'Human robot', cover: 'human', time: '6 minutes', who: 'The whole family', down: 1, line: 'Amma or Appa is the robot. Your words are the code.', learn: 'Clear steps and fixing mistakes' },
  { id: 'know', n: 'Do you know me?', cover: 'know', time: '5 minutes', who: 'One child, one grown-up', down: 0, line: 'Guess each other’s answers. Then tell the story behind them.', learn: 'Listening and speaking' },
  { id: 'lab', n: 'Kitchen table lab', cover: 'lab', time: '10 minutes', who: 'Two or more people', down: 1, line: 'Build with paper, cups and coins. Beat your family record.', learn: 'Real science with things at home' },
];

// Things to say after a game. The phone is only the reason to start.
const TALK = [
  'What did we do well as a team?', 'Who had the best idea today?', 'What made us laugh?', 'What was hard, and how did we fix it?',
  'What shall we try together tomorrow?', 'When did you feel proud today?', 'What can Amma or Appa learn from you?',
];

/* Two-hand rescue. The board is 360 wide and 520 high. h: holes [x, y], d: docks to reach, in order */
const RESCUE = [
  { t: 'First lift', h: [[95, 250]], d: [[230, 130]] },
  { t: 'Zig and zag', h: [[250, 330], [120, 220]], d: [[250, 110]] },
  { t: 'Two stops', h: [[110, 360], [180, 215], [285, 300]], d: [[90, 260], [270, 110]] },
  { t: 'The narrow gap', h: [[90, 335], [250, 335], [180, 190]], d: [[100, 110]] },
  { t: 'Home at last', h: [[160, 361], [112, 272], [253, 252], [207, 180]], d: [[180, 290], [90, 100]] },
];

const HUMAN = [
  ['Give a cushion to someone', 'The robot picks up a cushion and gives it to the smallest person in the room.', 'One cushion'],
  ['Three spoons in a cup', 'The robot puts three spoons, one by one, into a cup on the table.', '3 spoons and a steel or plastic cup'],
  ['Draw a house', 'The robot draws a house on paper. You may only say up, down, left, right, lift and draw.', 'Paper and a pencil'],
  ['Slippers in a line', 'The robot puts two pairs of slippers in a straight line.', '2 pairs of slippers'],
  ['The book tower', 'The robot makes a tower of five books. It must not fall.', '5 books'],
  ['High five', 'The robot walks across the room and gives someone a high five.', 'Nothing at all'],
];

// Who answers, question, four answers, story to tell. Order of languages: English, Kannada, Tamil, Hindi
const KNOW = [
  { who: 1, q: ['When I was small, which game did I love most?', 'ನಾನು ಚಿಕ್ಕವನಿದ್ದಾಗ ಯಾವ ಆಟ ನನಗೆ ತುಂಬಾ ಇಷ್ಟ?', 'நான் சிறு வயதில் எந்த விளையாட்டை மிகவும் விரும்பினேன்?', 'बचपन में मुझे कौन सा खेल सबसे ज़्यादा पसंद था?'],
    a: [['Ball games', 'ಚೆಂಡಿನ ಆಟ', 'பந்து விளையாட்டு', 'गेंद वाले खेल'], ['Hide and seek', 'ಕಣ್ಣಾಮುಚ್ಚಾಲೆ', 'கண்ணாமூச்சி', 'छुपन-छुपाई'], ['Board games', 'ಬೋರ್ಡ್ ಆಟ', 'பலகை விளையாட்டு', 'बोर्ड गेम'], ['Climbing trees', 'ಮರ ಹತ್ತುವುದು', 'மரம் ஏறுவது', 'पेड़ पर चढ़ना']],
    s: ['Tell where you played, and with whom.', 'ಎಲ್ಲಿ, ಯಾರ ಜೊತೆ ಆಡುತ್ತಿದ್ದಿರಿ ಎಂದು ಹೇಳಿ.', 'எங்கே, யாரோடு விளையாடினீர்கள் என்று சொல்லுங்கள்.', 'बताइए, कहाँ और किसके साथ खेलते थे।'] },
  { who: 0, q: ['What makes me happiest at school?', 'ಶಾಲೆಯಲ್ಲಿ ನನಗೆ ಹೆಚ್ಚು ಸಂತೋಷ ಕೊಡುವುದು ಯಾವುದು?', 'பள்ளியில் எனக்கு அதிக மகிழ்ச்சி தருவது எது?', 'स्कूल में मुझे सबसे ज़्यादा खुशी किससे मिलती है?'],
    a: [['My friends', 'ನನ್ನ ಸ್ನೇಹಿತರು', 'என் நண்பர்கள்', 'मेरे दोस्त'], ['Sports', 'ಕ್ರೀಡೆ', 'விளையாட்டு', 'खेलकूद'], ['A lesson I like', 'ಇಷ್ಟವಾದ ಪಾಠ', 'பிடித்த பாடம்', 'पसंद का विषय'], ['Lunch time', 'ಊಟದ ಸಮಯ', 'மதிய உணவு நேரம்', 'लंच का समय']],
    s: ['Tell about one happy moment this week.', 'ಈ ವಾರದ ಒಂದು ಸಂತೋಷದ ಕ್ಷಣವನ್ನು ಹೇಳಿ.', 'இந்த வாரத்தின் ஒரு மகிழ்ச்சியான தருணத்தைச் சொல்லுங்கள்.', 'इस हफ़्ते का एक खुशी का पल बताइए।'] },
  { who: 1, q: ['As a child, what did I want to become?', 'ಚಿಕ್ಕಂದಿನಲ್ಲಿ ನಾನು ಏನಾಗಬೇಕೆಂದು ಬಯಸಿದ್ದೆ?', 'சிறு வயதில் நான் என்னவாக விரும்பினேன்?', 'बचपन में मैं क्या बनना चाहता या चाहती थी?'],
    a: [['A teacher', 'ಶಿಕ್ಷಕ', 'ஆசிரியர்', 'शिक्षक'], ['A doctor', 'ವೈದ್ಯ', 'மருத்துவர்', 'डॉक्टर'], ['A sports star', 'ಆಟಗಾರ', 'விளையாட்டு வீரர்', 'खिलाड़ी'], ['Something else', 'ಬೇರೆ ಏನೋ', 'வேறு ஏதோ', 'कुछ और']],
    s: ['Tell why. What changed after that?', 'ಏಕೆ ಎಂದು ಹೇಳಿ. ನಂತರ ಏನು ಬದಲಾಯಿತು?', 'ஏன் என்று சொல்லுங்கள். பிறகு என்ன மாறியது?', 'क्यों? फिर क्या बदला, यह बताइए।'] },
  { who: 0, q: ['When I am sad, what helps me most?', 'ನನಗೆ ಬೇಸರವಾದಾಗ ಯಾವುದು ಹೆಚ್ಚು ಸಹಾಯ ಮಾಡುತ್ತದೆ?', 'நான் சோகமாக இருக்கும்போது எது எனக்கு உதவும்?', 'जब मैं उदास होता या होती हूँ, तो क्या अच्छा लगता है?'],
    a: [['A hug', 'ಒಂದು ಅಪ್ಪುಗೆ', 'ஒரு அணைப்பு', 'गले लगना'], ['Quiet time', 'ಸ್ವಲ್ಪ ಶಾಂತ ಸಮಯ', 'அமைதியான நேரம்', 'थोड़ा शांत समय'], ['Talking', 'ಮಾತನಾಡುವುದು', 'பேசுவது', 'बात करना'], ['Playing', 'ಆಟ ಆಡುವುದು', 'விளையாடுவது', 'खेलना']],
    s: ['Give each other that thing now, for one minute.', 'ಈಗ ಒಂದು ನಿಮಿಷ ಅದನ್ನೇ ಒಬ್ಬರಿಗೊಬ್ಬರು ಕೊಡಿ.', 'இப்போது ஒரு நிமிடம் அதை ஒருவருக்கொருவர் கொடுங்கள்.', 'अभी एक मिनट के लिए एक-दूसरे को वही दीजिए।'] },
  { who: 1, q: ['Which food from my childhood do I miss?', 'ನನ್ನ ಬಾಲ್ಯದ ಯಾವ ತಿಂಡಿ ನನಗೆ ನೆನಪಾಗುತ್ತದೆ?', 'என் சிறு வயது உணவில் எதை நினைத்து ஏங்குகிறேன்?', 'बचपन का कौन सा खाना मुझे याद आता है?'],
    a: [['A sweet', 'ಸಿಹಿ ತಿಂಡಿ', 'இனிப்பு', 'मिठाई'], ['A snack', 'ಕುರುಕಲು ತಿಂಡಿ', 'நொறுக்குத் தீனி', 'नमकीन'], ['A home meal', 'ಮನೆಯ ಊಟ', 'வீட்டுச் சாப்பாடு', 'घर का खाना'], ['Fruit from a tree', 'ಮರದ ಹಣ್ಣು', 'மரத்துப் பழம்', 'पेड़ का फल']],
    s: ['Plan a day to make it or buy it together.', 'ಒಟ್ಟಿಗೆ ಅದನ್ನು ಮಾಡಲು ಅಥವಾ ತರಲು ಒಂದು ದಿನ ಆರಿಸಿ.', 'சேர்ந்து அதைச் செய்ய அல்லது வாங்க ஒரு நாளைத் தேர்ந்தெடுங்கள்.', 'उसे साथ में बनाने या लाने का एक दिन चुनिए।'] },
  { who: 0, q: ['What do I want to do more with you?', 'ನಿಮ್ಮ ಜೊತೆ ನಾನು ಇನ್ನೂ ಹೆಚ್ಚು ಏನು ಮಾಡಲು ಬಯಸುತ್ತೇನೆ?', 'உங்களோடு நான் இன்னும் அதிகமாக என்ன செய்ய விரும்புகிறேன்?', 'मैं आपके साथ और ज़्यादा क्या करना चाहता या चाहती हूँ?'],
    a: [['Play', 'ಆಟ', 'விளையாட', 'खेलना'], ['Hear stories', 'ಕಥೆ ಕೇಳುವುದು', 'கதை கேட்க', 'कहानी सुनना'], ['Go for walks', 'ವಾಕಿಂಗ್', 'நடக்கப் போக', 'सैर पर जाना'], ['Cook', 'ಅಡುಗೆ ಮಾಡುವುದು', 'சமைக்க', 'खाना बनाना']],
    s: ['Choose a day and time for it. Shake hands on it.', 'ಅದಕ್ಕೆ ದಿನ ಮತ್ತು ಸಮಯ ಆರಿಸಿ. ಕೈ ಕುಲುಕಿ ಒಪ್ಪಿಕೊಳ್ಳಿ.', 'அதற்கு ஒரு நாளும் நேரமும் முடிவு செய்து, கைகுலுக்குங்கள்.', 'उसके लिए दिन और समय तय कीजिए और हाथ मिलाइए।'] },
];

const HOMELAB = [
  { n: 'Paper bridge', use: '2 cups, 1 sheet of paper, coins', goal: 'Make a paper bridge between two cups. How many coins can it hold?', unit: 'coins', kid: 'Fold the paper in different ways', big: 'Add the coins, one by one', why: 'Flat paper bends easily. Folds like a fan make it stiff, because the paper now stands on its edge.' },
  { n: 'Tall tower', use: 'Newspaper and tape', goal: 'Build the tallest tower that stands for ten seconds. Measure it.', unit: 'cm', kid: 'Roll the paper into tubes', big: 'Hold the base and tape it', why: 'A wide base keeps the weight inside the feet, so the tower does not tip over.' },
  { n: 'Foil boat', use: 'Kitchen foil, a bowl of water, coins', goal: 'Make a boat from foil. How many coins can it carry before it sinks?', unit: 'coins', kid: 'Shape the boat', big: 'Fill the bowl and stay beside it', why: 'A wide boat pushes away more water, and that water pushes the boat up.' },
  { n: 'Long glider', use: '2 sheets of paper', goal: 'Each person makes a paper plane. Which one flies farthest? Measure in steps.', unit: 'steps', kid: 'Fold and throw', big: 'Teach the plane you made as a child', why: 'A little weight in the nose and wide wings help the plane glide instead of falling.' },
  { n: 'Balloon car', use: '1 balloon, a straw, a light toy car, tape', goal: 'Make a car that moves with air. How far does it go?', unit: 'cm', kid: 'Let the balloon go', big: 'Blow the balloon and tape it', why: 'Air rushes out at the back, so the car is pushed to the front.' },
];

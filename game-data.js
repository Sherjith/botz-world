// Botz City missions. o: 1 = pick in order, 0 = pick all the right ones in any order.
// Each mission: question, order?, right answers, wrong answers, what we learned.
const SUBJECTS = { maths: 'Maths', science: 'Science', english: 'English', social: 'Social' };
const MISSIONS = {
  maths: [[
    ['Pick all the multiples of 6', 0, ['12', '18', '30', '42'], ['14', '20', '27', '35'], 'Multiples of 6 are in the 6 times table: 6 × 2, 6 × 3, 6 × 5 and 6 × 7.'],
    ['Smallest to biggest', 1, ['109', '190', '901', '910'], [], 'Compare hundreds first, then tens, then ones.'],
    ['Count in 25s', 1, ['25', '50', '75', '100'], ['40', '60', '85'], 'Four 25s make 100, just like four quarters make one whole.'],
    ['Pick the fractions equal to one half', 0, ['2/4', '3/6', '5/10'], ['2/3', '3/5', '1/4'], 'A fraction is one half when the bottom is double the top.'],
  ], [
    ['Pick all the prime numbers', 0, ['11', '17', '23', '29'], ['21', '27', '33', '39'], 'A prime number has only two factors: 1 and itself. 21, 27, 33 and 39 can all be divided by 3.'],
    ['Smallest to biggest', 1, ['−8', '−3', '0', '5'], [], 'On a number line, −8 is to the left of −3, so it is smaller.'],
    ['Solve 2x + 6 = 14, step by step', 1, ['2x = 14 − 6', '2x = 8', 'x = 4'], ['x = 10', '2x = 20'], 'Take away 6 first. Then divide both sides by 2.'],
    ['Pick all the square numbers', 0, ['49', '81', '121', '144'], ['50', '99', '111', '148'], '7 × 7, 9 × 9, 11 × 11 and 12 × 12.'],
  ]],
  science: [[
    ['How does a plant grow?', 1, ['Seed', 'Sprout', 'Plant', 'Flower', 'Fruit'], [], 'The fruit holds new seeds, and the story starts again.'],
    ['Who eats whom? Start with the plant', 1, ['Grass', 'Insect', 'Frog', 'Snake', 'Eagle'], [], 'This is a food chain. Energy passes from grass up to the eagle.'],
    ['Pick all the living things', 0, ['Tree', 'Fish', 'Bird', 'Mushroom'], ['Rock', 'Water', 'Chair', 'Cloud'], 'Living things grow, need food and make more of their own kind.'],
    ['Planets, nearest to the Sun first', 1, ['Mercury', 'Venus', 'Earth', 'Mars'], ['Moon'], 'The Moon is not a planet. It goes around Earth.'],
  ], [
    ['Pick what lets electricity pass', 0, ['Copper', 'Iron', 'Silver', 'Aluminium'], ['Rubber', 'Wood', 'Glass', 'Plastic'], 'Metals are good conductors. That is why robot wires are copper with a plastic cover.'],
    ['Follow the food you eat', 1, ['Mouth', 'Food pipe', 'Stomach', 'Small intestine', 'Large intestine'], ['Lungs'], 'Most of the food is taken in by the body in the small intestine.'],
    ['Pick energy that does not run out', 0, ['Sun', 'Wind', 'Tides', 'Flowing water'], ['Coal', 'Petrol', 'Diesel', 'Natural gas'], 'These are renewable. Coal, oil and gas take millions of years to form.'],
    ['Body parts, smallest to biggest', 1, ['Cell', 'Tissue', 'Organ', 'Organ system'], [], 'Cells make tissue, tissues make an organ, and organs work together in a system.'],
  ]],
  english: [[
    ['Make a sentence', 1, ['The', 'robot', 'helps', 'my', 'friend.'], [], 'The robot helps my friend. A sentence starts with a capital and ends with a full stop.'],
    ['Spell the word for our Earth: a …', 1, ['P', 'L', 'A', 'N', 'E', 'T'], [], 'P-L-A-N-E-T. Say it, spell it, say it again.'],
    ['Pick all the doing words', 0, ['eat', 'carry', 'write', 'bring'], ['table', 'happy', 'river', 'softly'], 'Doing words are called verbs. You can act them out.'],
    ['Put them in A to Z order', 1, ['battery', 'motor', 'sensor', 'wheel'], [], 'Look at the first letters: b, m, s, w.'],
  ], [
    ['Make a sentence', 1, ['Although', 'it', 'rained,', 'we', 'played.'], ['but'], 'Although it rained, we played. With “although” we do not need “but”.'],
    ['Pick all the adjectives', 0, ['brave', 'gentle', 'ancient', 'curious'], ['bravely', 'gently', 'courage', 'decide'], 'An adjective describes a noun: a brave girl, an ancient fort.'],
    ['Pick words that mean very big', 0, ['huge', 'vast', 'enormous', 'gigantic'], ['tiny', 'narrow', 'quick', 'quiet'], 'These are synonyms: words with nearly the same meaning.'],
    ['Three forms of “write”', 1, ['write', 'wrote', 'written'], ['writed', 'wroted'], 'I write today. I wrote yesterday. I have written many times.'],
  ]],
  social: [[
    ['Smallest place to biggest', 1, ['Village', 'District', 'State', 'Country'], [], 'Many villages make a district, many districts make a state.'],
    ['Pick the states in South India', 0, ['Kerala', 'Karnataka', 'Tamil Nadu', 'Telangana'], ['Punjab', 'Gujarat', 'Assam', 'Bihar'], 'Andhra Pradesh is in South India too.'],
    ['Go round clockwise from North', 1, ['North', 'East', 'South', 'West'], [], 'The Sun rises in the East. Robots use directions to find their way.'],
    ['Pick all the continents', 0, ['Asia', 'Africa', 'Europe', 'Antarctica'], ['India', 'Brazil', 'Japan', 'London'], 'India and Japan are countries in Asia.'],
  ], [
    ['Oldest to newest in Indian history', 1, ['Harappa', 'Ashoka', 'Akbar', 'Freedom 1947'], [], 'Harappan cities came more than 4,000 years ago. Ashoka ruled over 2,000 years ago, and Akbar in the 1500s.'],
    ['Pick the rivers of India', 0, ['Ganga', 'Kaveri', 'Godavari', 'Narmada'], ['Nile', 'Amazon', 'Thames', 'Danube'], 'The Narmada flows west. The Kaveri and Godavari flow east.'],
    ['Pick the crops grown in winter (rabi)', 0, ['Wheat', 'Mustard', 'Gram', 'Barley'], ['Cotton', 'Jute', 'Soybean'], 'Rabi crops are sown in winter and cut in spring.'],
    ['Into the Earth, from the outside', 1, ['Crust', 'Mantle', 'Outer core', 'Inner core'], [], 'We live on the crust. The inner core is solid and very hot.'],
  ]],
};
const BOTS = [['car', 'Rover', 0], ['dog', 'Robo dog', 12], ['arm', 'Arm bot', 30]];

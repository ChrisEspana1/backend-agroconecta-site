const offensiveWords = [
'idiota',
'estúpido',
'imbécil',
'tonto',
'cretino',
'burro',
'cabrón',  
'gilipollas',
'maldito',
'jodido',
'puta',
'maricón',
'coño',
'hostia',  
'carajo',
'verga',
'culero',
'pinche',
'chingar',
'cabronazo',
'negro',
'indio'
];

function checkOffensiveWords(text) {
  if (!text || typeof text !== 'string') return false;

  const normalizedText = text.toLowerCase();

  return offensiveWords.some(word => normalizedText.includes(word));
}

module.exports = {
  checkOffensiveWords
};

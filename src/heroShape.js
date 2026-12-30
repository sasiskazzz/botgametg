// Collision/interaction anchors matching the plush silhouettes. Coordinates are
// in model space (feet on y=0), except face, ears and hatTop, which are HD-relative.
// Keep the first two circles feet, then torso and head, for the photo game's hit reactions.
const BUNNY={center:1.04,circles:[[-.19,.12,.15],[.19,.12,.15],[0,.49,.39],[0,.84,.42],[0,1.4,.65],[-.25,2.24,.19],[.25,2.24,.19]],face:[0,-.13,.548],mouth:[0,-.34,.514],head:[0,-.13,.1,.65],belly:[0,.55,.3,.36],ears:[[-.28,.79,-.015,.19],[.28,.79,-.015,.19]],tail:[0,.66,-.28,.175],hatTop:.72,faceY:1.02,top:2.66,perch:2.54};
const CAN={center:1.14,circles:[[-.27,.12,.12],[.27,.12,.12],[0,.68,.49],[0,1.24,.52],[0,1.82,.50]],face:[0,.064,.548],mouth:[0,-.198,.56],head:[0,.28,.1,.63],belly:[0,.64,.33,.50],ears:[],tail:null,hatTop:1.08,faceY:.92,top:2.32,perch:2.3};
const LEGACY={center:.95,circles:[[-.27,.12,.12],[.27,.12,.12],[0,.42,.34],[0,.85,.38],[0,1.56,.53]],face:[0,-.09,.585],mouth:[0,-.3,.60],head:[0,-.02,.1,.64],belly:[0,.7,.15,.44],ears:[[-.47,.72,-.05,.17],[.47,.72,-.05,.17]],tail:null,hatTop:.72,faceY:1.12,top:2.28,perch:1.90};
export const heroShape=q=>q?.plush==='she'?BUNNY:q?.plush==='he'?CAN:LEGACY;

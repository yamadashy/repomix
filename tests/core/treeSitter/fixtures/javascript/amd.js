require(['dep'], cb);
const loaded = require(['dep'], cb);
require(['dep'], (dep) => {
  initialize(dep);
});
var kept = require('one'), skipped = require(['two'], cb);
require();
require(/* module */ 'three');

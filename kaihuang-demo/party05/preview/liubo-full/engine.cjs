'use strict';
const run=require('../jade/engine.cjs'),build=require('./build.cjs');
module.exports=(fn,options)=>run(fn,options,build);

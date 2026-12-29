'use strict';
module.exports=(fn,options)=>require('../jade/engine.cjs')(fn,options,require('./build.cjs'));

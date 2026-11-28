namespace traininglog;

using { cuid, managed } from '@sap/cds/common';

entity Runs: cuid, managed {
  runDate        : Date;
  distanceKm     : Decimal @assert.range: [1, 100]; //range between 1 to 100km's
  durationSeconds: Integer;
  runType        : String(20);
  notes          : String(100);
}
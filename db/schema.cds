namespace traininglog;

using { cuid, managed } from '@sap/cds/common';

entity Runs: cuid, managed {
  runDate        : Date;
  distanceKm     : Decimal(5, 2) @assert.range: [1, 100]; //range between 1 to 100km's
  durationSeconds: Integer;
  runType        : String(20);
  notes          : String(100);
}
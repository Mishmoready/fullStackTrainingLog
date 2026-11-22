namespace traininglog;

using { cuid, managed } from '@sap/cds/common';

entity Runs: cuid, managed {
  runDate               : Date;
  distanceKm            : Decimal(5, 2);
  durationSeconds       : Integer;
  runType               : String(20);
  notes                 : String(100);
}
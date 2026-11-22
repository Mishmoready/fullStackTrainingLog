using traininglog from '../db/schema';

service TrainingService {

    entity Runs as projection on traininglog.Runs;

}
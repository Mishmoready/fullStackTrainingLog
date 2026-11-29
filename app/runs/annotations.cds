using TrainingService from '../../srv/trainingdocs';

annotate TrainingService.Runs with @(UI.LineItem: [
    {Value: runDate},
    {Value: distanceKm},
    {Value: durationSeconds},
    {Value: runType},
    {Value: notes}
]);

annotate TrainingService.Runs with {
    runDate         @title: 'Date of Run';
    distanceKm      @title: 'Run Distance (km)';
    durationSeconds @title: 'Run Time (s)';
    runType         @title: 'Type of Run';
    notes           @title: 'Running Notes';
};

import { bucket, defineRailway, github, postgres, project, service, volume } from "railway/iac";

export default defineRailway(() => {
  const Postgres = postgres("Postgres", { region: "europe-west4-drams3a", volume: { allowOnlineResize: true, region: "europe-west4-drams3a", sizeMB: 5000 } });
  Postgres.deploy = { multiRegionConfig: { "europe-west4-drams3a": { numReplicas: 1 } } };
  Postgres.networking = { privateNetworkEndpoint: "postgres" };
  const postgresVolume = volume("postgres-volume", { alerts: { usage: { "100": {}, "80": {}, "95": {} } }, allowOnlineResize: true, region: "europe-west4-drams3a", sizeMB: 5000 });
  const resilientFlask = bucket("resilient-flask", { region: "ams" });
  const communityApp = service("community-app", {
    source: github("jimbobbyjimbo/community-app", { branch: "main", checkSuites: false }),
    build: { buildEnvironment: "V3", builder: "RAILPACK" },
    replicas: { "europe-west4-drams3a": 1 },
  });

  return project("plankton-project-community", {
    variables: { managed: true },
    resources: [communityApp, Postgres, postgresVolume, resilientFlask],
  });
});

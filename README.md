# DeliveryOS Mesh

DeliveryOS Mesh is a set of four agentic websites that together cover the software delivery lifecycle: DevOps, testing, source repositories and task tracking. Each website is built and run on its own, and the four are designed to work together as a mesh.

## Context

This project is being developed for the **Cognizant Open Agentic Web Challenge**.

## The four websites

| Site | Purpose |
| --- | --- |
| `deliveryos-devops` | DevOps work, such as builds, deployments and pipelines. |
| `deliveryos-testing` | Testing work, such as test planning, running tests and reporting results. |
| `deliveryos-repo` | Source code repository work, such as code, branches and pull requests. |
| `deliveryos-tasks` | Task and work item tracking. |

## Repository structure

This is a monorepo: one Git repository that holds all four websites.

```
deliveryos-mesh/
├── sites/
│   ├── deliveryos-devops/
│   ├── deliveryos-testing/
│   ├── deliveryos-repo/
│   └── deliveryos-tasks/
├── docs/
├── specs/
├── README.md
└── .gitignore
```

- `sites/` contains the four websites. Each site is self-contained, with its own code, dependencies and configuration, and does not share code with the other sites.
- `docs/` contains project-wide documentation.
- `specs/` contains specifications and design documents, both for each site and for how the sites work together.

## Licence

DeliveryOS Mesh is licensed under the Apache License, Version 2.0 (`LICENSE`). Each site's `runtime/` folder is third-party software under the same licence; see its `runtime/LICENSE.txt` and the site's `NOTICE.txt` for the source.

## Status

The project is in its initial setup phase. Implementation details and technology choices are still being finalized and will be documented here as they are decided.

# Live D&D List
## Overview
This is a Spring Boot application for creating and managing D&D and Vampire: The Masquerade character sheets, built with REST architecture. The app provides a user-friendly interface for creating characters, managing them and sharing read-only links.
## Development state
Currently in active development. The first registered account receives the administrator role; all later registrations are regular users. Migration `V24` keeps the oldest account as administrator and demotes any other accounts that were auto-promoted before this rule existed.
Latest release version - [Live D&D List 0.0.1](http://live-dnd-list.duckdns.org/)
## Tech stack
- JDK 21
- JWT 0.12.3
- Spring Boot 4.0.2
- PostgreSQL:18-alpine
- Redis (latest)

The D&D catalog is bundled as JSON resources and seeded locally on startup; the
application does not call an external catalog API. See `docs/dnd-catalog-data.md`.
## Building and running
To run this app locally you should install Docker and Docker Compose.
If you want to run this app locally use this commands:<br>
```bash
cd _your-project-root-folder_
git clone https://github.com/Margit-The-Fell-Omen/liveDndList.git
docker compose up --build
```
Then frontend will run on port 80 and backend will run on post 8080.<br>
**IMPORTANT:** if you experience infinite startup loop of docker services - remove `restart: always` lines from all containers in `docker-compose.yml` file.
## Contributing
For guidelines see `CONTRIBUTING.md`.
## Versioning scheme
Will be decided in the future.
## Sonar Cloud
Project is checked by Sonar Cloud free [Link to Sonar Cloud](https://sonarcloud.io/summary/overall?id=Margit-The-Fell-Omen_liveDndList&branch=master)
## License
This project is released into public domain.

See UNLICENSE.md for details.

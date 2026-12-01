---
title: Docker
order: 3
---

# Docker installation

Zammad can be deployed using Docker Compose, either from the command line or from any graphical Docker front end
that can create Compose stacks on a standalone Docker host. Docker Swarm is not supported.

::: info

We document the Zammad application and its Compose stack, not the surrounding Docker tooling. If you choose to run
Zammad via Docker, support is only provided for the Zammad application.
:::

## Prerequisites

- Make sure your Docker Compose setup matches the
  [requirements](https://github.com/zammad/zammad-docker-compose#requirements){target=_blank}
  you can find in the README of Zammad's Docker Compose repository.
- Make sure to have at least 4 GB of RAM to run the containers.
- Adjust your host's settings to run Elasticsearch properly:

  ```sh
  sudo sysctl -w vm.max_map_count=262144
  ```

## Deployment with Docker Compose

### Step 1: Clone the GitHub repo

```sh
git clone https://github.com/zammad/zammad-docker-compose.git
```

Make sure to run `git pull` frequently to fetch updates. Alternatively, you can download the files from the
[releases page](https://github.com/zammad/zammad-docker-compose/releases){target=_blank}.

### Step 2: Adjust environment as needed

In case our default environment is not what you are looking for, you can customize the stack using predefined scenarios
and adjust environment variables. Jump to the [customization section](#customizing-the-zammad-stack) below to find more
information.

### Step 3: Start the stack

```sh
cd zammad-docker-compose
```

```sh
docker compose up -d
```

Optional: Use an additional `.yml` file to use a pre-defined scenario. Read on in the
[Customizing the Zammad Stack](#customizing-the-zammad-stack) section.

After the stack is ready, you can access Zammad via the configured Docker host
and port, e.g. `http://localhost:8080/`.

## Deployment with a graphical UI

Stack-capable Docker front ends (web UIs that create Compose stacks) deploy Zammad with the same values a
repository build uses:

- **Repository**: `https://github.com/zammad/zammad-docker-compose`
- **Reference / branch**: `master`
- **Compose path**: `docker-compose.yml`

If your front end supports it and you'd rather add a Compose recipe than build from a repository, copy the default
from [docker-compose.yml](https://raw.githubusercontent.com/zammad/zammad-docker-compose/master/docker-compose.yml){target=_blank}.

Give the stack a name of your choice and deploy it. The first deployment may take a while until the Docker images are
fetched. After the stack is ready, you can access Zammad via the configured Docker host and port,
e.g. `http://localhost:8080/`.

For the clicks that are specific to your front end, see its own documentation.

## Exposing the stack via HTTPS

To publish a Zammad stack on the internet, it needs to be secured via the HTTPS protocol. To achieve that without
modifying the Zammad stack, you can:

- Use a reverse proxy like Nginx Proxy Manager (NPM). It has a GUI that provides an easy
  [Let's Encrypt](https://letsencrypt.org/){target=_blank} integration.
- Use a Cloudflare tunnel, which provides SSL termination.

Both scenarios are covered in the separate [Docker Compose Scenarios](/en/reference/docker-compose-scenarios) page.

Single sign-on with Kerberos uses the same reverse proxy, see
[Single sign-on with Kerberos](/en/tutorials/sso-kerberos).

## Customizing the Zammad stack

The Zammad Docker Compose stack is ready to run with its default settings. You can adapt it to your environment by
loading predefined scenario files, adjusting environment variables and adding files specific to your instance.

See the [Docker Compose scenarios page](/en/reference/docker-compose-scenarios) for supported use cases and detailed
instructions on loading scenario files. To change individual settings, use
[Docker specific environment variables](/en/reference/environment-variables).

If you deployed the stack with Docker Compose by cloning the repository, use its `local/` directory for files that
belong only to your instance. See the
[customize the stack locally](/en/reference/docker-compose-scenarios#customize-the-stack-locally) section for details.

## How to run commands in the stack

Execute commands in your Docker stack by calling `rails` or `rake` via one of the following methods by using
`bundle exec`.

Directly execute a specific command:

```sh
docker compose run --rm zammad-railsserver bundle exec rails r '...your rails command here...'
```

Run the interactive Rails console to manually enter Rails commands:

```sh
docker compose run --rm zammad-railsserver bundle exec rails c
```

Via `docker compose exec`:

```sh
docker compose exec zammad-railsserver bundle exec rails r '...your rails command here...'
```

::: tip
If you need to retrieve information from the Rails server, you can, for example,
place `pp` (pretty print) in front of your Rails command. This leads to an
output in your terminal.
:::

If you don't use the Docker Compose CLI, open a console on the running `zammad-railsserver` container in your Docker
front end and run the same `bundle exec` commands there.

## Software bill of materials

The Zammad image from 7.4 on carries a [software bill of materials](/en/reference/software-bill-of-materials), which
you can read out of the image without running it.

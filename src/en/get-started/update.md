---
title: Update
order: 3
---

# Updating Zammad

<!--@include: @/en/modules/zammad-services-hint.md-->

Before updating Zammad, we strongly recommend to take a look at our
[release notes](https://zammad.com/en/releases){target=_blank}. You can find
information about features, fixes and technical remarks and breaking
changes.

Be aware that you should not skip major Zammad versions while updating. That
means, for example, your upgrade path from version `2.4` to `5.1` (assuming
this is the current stable) would be: `2.4` → `3.0` → `4.0` → `5.0` →
`latest stable (5.1)`

::: info
This page describes how to update Zammad only. In case you want to update your host operating system too, have a look
at [Host Upgrade and Repository Migration](host-upgrade-repo-migration) instructions.
:::

## Update package installation

### Check dependencies

Before proceeding, double-check that your system environment matches Zammad's
requirements (see [Prerequisites](installation/prerequisites) and
[Package Installation](installation/package)).

### Stop Zammad

```sh
sudo systemctl stop zammad
```

### Backup Zammad

Create a backup. You can use the
[backup script](/en/tutorials/backup-restore) which is shipped with the Zammad package.

### Update Zammad

::: info
If you update your complete system and there are updates for Zammad **and** your
database server, this could lead to errors because your database may not be
online again when Zammad is updated.

In such a case, you might want to exclude Zammad from updating temporarily as
you can see in the commands below.
:::

::: tabs key:distros

=== Ubuntu
Update package lists:

```sh
sudo apt update
```

Disable updates for Zammad:

```sh
sudo apt-mark hold zammad
```

Update all packages except Zammad:

```sh
sudo apt upgrade
```

Re-enable updates for Zammad:

```sh
sudo apt-mark unhold zammad
```

Update Zammad:

```sh
sudo apt upgrade
```

=== Debian
Update package lists:

```sh
sudo apt update
```

Disable updates for Zammad:

```sh
sudo apt-mark hold zammad
```

Update all packages except Zammad:

```sh
sudo apt upgrade
```

Re-enable updates for Zammad:

```sh
sudo apt-mark unhold zammad
```

Update Zammad:

```sh
sudo apt upgrade
```

=== OpenSUSE/SLES

Update package lists:

```sh
sudo zypper refresh
```

Disable updates for Zammad:

```sh
sudo zypper addlock zammad
```

Update all packages except Zammad:

```sh
sudo zypper update
```

Re-enable updates for Zammad:

```sh
sudo zypper removelock zammad
```

Update Zammad:

```sh
sudo zypper update
```

=== CentOS/RHEL

Update all packages except Zammad:

```sh
sudo dnf upgrade --exclude zammad
```

Update Zammad:

```sh
sudo dnf upgrade
```

:::

### Additional steps

Updating Elasticsearch may be relevant, too. Make sure to have a supported
version of Elasticsearch installed
(see [package installation](/en/get-started/installation/package#elasticsearch)
for supported versions).

If you have to update Elasticsearch, please have a look at
[their documentation](https://www.elastic.co/guide/en/elasticsearch/reference/current/setup-upgrade.html){target=_blank}
and follow the instructions.

### Rebuild Elasticsearch index <Badge type="tip" text="optional" />

Only needed if the release note tells you to rebuild the Elasticsearch index.

Without specifying CPU cores to use:

```sh
zammad run rake zammad:searchindex:rebuild
```

With specifying CPU cores to use (example 8):

```sh
zammad run rake zammad:searchindex:rebuild[8]
```

### Start Zammad

```sh
sudo systemctl start zammad
```

## Update Docker installation

::: warning
Docker Compose stack updates may require extra steps or introduce breaking
changes. Always check the [Docker Compose release notes](https://github.com/zammad/zammad-docker-compose/releases){target=_blank}
for update instructions first.
:::

::: tip
If you want to update Zammad to a specific version, use the `VERSION` environment variable
([example](https://github.com/zammad/zammad-docker-compose/blob/master/.env.dist){target=_blank}
with further explanation) and specify the version number.
:::

### Updating Docker Compose based installations

```sh
cd zammad-docker-compose
```

```sh
git pull
```

```sh
docker compose pull
```

```sh
docker compose up -d
```

### Updating graphical UI based installations

If you deployed the stack with a graphical Docker front end, pull the updated images before or during the
redeployment. Redeploying alone keeps the images cached on the Docker host, so Zammad would run the old version.
Which files the redeployment uses depends on how the stack was created:

- **Deployed from a repository**: redeploy the stack from the same repository, so the front end fetches the updated
  files.
- **Created from a pasted Compose recipe**: when a release changes the recipe, replace the Compose content with the
  current [docker-compose.yml](https://raw.githubusercontent.com/zammad/zammad-docker-compose/master/docker-compose.yml){target=_blank}
  before redeploying. Keep dependency versions compatible with the Zammad version you run: the recipe defaults
  track the latest release, so pin variables like `ELASTICSEARCH_VERSION` in your environment if you stay on an
  older `VERSION`. Merge your own adjustments and scenario settings into the fresh recipe first, in the order
  described under [Customizing the Zammad Stack](/en/get-started/installation/docker#customizing-the-zammad-stack),
  or they are lost with the replaced content.

### Rebuild Elasticsearch index <Badge type="tip" text="optional" />

Only needed if the release note tells you to rebuild the Elasticsearch index.

Without specifying CPU cores:

```sh
docker compose run --rm zammad-railsserver bundle exec rake zammad:searchindex:rebuild
```

With specifying CPU cores to use (example 8):

```sh
docker compose run --rm zammad-railsserver bundle exec rake zammad:searchindex:rebuild[8]
```

If you don't use the Docker Compose CLI, open a console on the running `zammad-railsserver` container in your Docker
front end and run the same `bundle exec` commands there.

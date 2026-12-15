# Zammad Installation

> Documentation and setup instructions for Zammad.

I want you to install Zammad for me. Execute all the steps below autonomously.

OBJECTIVE: Install Zammad.

DONE WHEN: Zammad is running and accessible via web browser under hostname or IP address.

## Prerequisites

- Host operating system: Ubuntu (22.04, 24.04 or 26.04) or Debian (12 or 13).
- Installed curl, apt-transport-https and gnupg.
- A locale with UTF-8 support.
- At least 4 GB of RAM.

## High-Level Steps

1. Install Elasticsearch
2. Install Zammad
3. Configure Zammad
4. Run Zammad and check if installation was successful

## Agentic Guidance

- Present a concrete step plan, required privileges, and a rollback plan; request confirmation before applying changes.
- After each major step, verify outcome and report success/failure.

## TODO

### Check for Existing Elasticsearch Installation

Check whether Elasticsearch is already installed and which version it runs:

```sh
dpkg-query -W -f='${Version}\n' elasticsearch 2>/dev/null || true
```

If Elasticsearch is installed with a version 8.x below 8.19, stop here. Do not add the 9.x repository or install the package; require a separately planned upgrade of the existing Elasticsearch installation first.

If Elasticsearch is installed with version 7.x, stop here. Nodes earlier than 7.17 must first upgrade to 7.17, with upgrade checks and any required index migration completed, before proceeding to 8.19. Then complete the intermediate upgrade to 8.19 before proceeding to 9.x. Completing Upgrade Assistant checks or an index migration alone does not permit a direct 7.x-to-9.x upgrade. Once 8.19 is installed, follow the 8.19 guidance below.

If Elasticsearch is installed with version 8.19, do not add the 9.x repository or install the package until all critical Upgrade Assistant findings are resolved and any required index migration is complete. Check for version-specific plugins with `sudo /usr/share/elasticsearch/bin/elasticsearch-plugin list` and prepare compatible plugin versions for the upgraded node before starting it. After the package upgrade, stop and start the node as part of the planned upgrade and verify the running version before continuing (see Start Elasticsearch below). If a separate upgrade is planned, stop this procedure until that upgrade is complete; a plan alone is not sufficient preparation.

If Elasticsearch 9.x is already installed, check whether version-specific plugins are present:

```sh
sudo /usr/share/elasticsearch/bin/elasticsearch-plugin list
```

If plugins are listed, do not run repository setup or `apt install` without plugin preparation. Either reuse the existing installed package (skip adding the repository and installing the package) or stop and require a planned Elasticsearch upgrade that also updates its plugins. When reusing the existing installation, use that node's actual endpoint, credentials, and CA settings in the Configure Zammad steps.

For all other cases, continue with the next steps.

### Add Elasticsearch Repository Key

```sh
curl -fsSL https://artifacts.elastic.co/GPG-KEY-elasticsearch | \
  gpg --dearmor | sudo tee /usr/share/keyrings/elasticsearch-keyring.gpg \
  && sudo chmod 644 /usr/share/keyrings/elasticsearch-keyring.gpg
```

### Add Elasticsearch Repository

```sh
echo "deb [signed-by=/usr/share/keyrings/elasticsearch-keyring.gpg] https://artifacts.elastic.co/packages/9.x/apt stable main" | sudo tee /etc/apt/sources.list.d/elastic-9.x.list
```

### Install Elasticsearch

```sh
sudo apt update && sudo apt install elasticsearch
```

Make sure to remember or save the password which gets shown during installation.

### Start Elasticsearch

For a newly installed Elasticsearch, enable and start the service:

```sh
sudo systemctl enable elasticsearch.service --now
```

If Elasticsearch was already running and was upgraded by the package installation, stop and start the service explicitly after preparing its plugins, then verify the running version before continuing:

```sh
sudo systemctl stop elasticsearch.service
sudo systemctl start elasticsearch.service
```

`systemctl enable --now` does not restart an already active service.

### Add Zammad Repository Key

Ubuntu & Debian:

```sh
curl -fsSL https://go.packager.io/srv/deb/zammad/zammad/gpg-key.asc | \
   gpg --dearmor | sudo tee /usr/share/keyrings/zammad.gpg > /dev/null \
   && sudo chmod 644 /usr/share/keyrings/zammad.gpg
```

### Add Zammad Repository

Debian 12:

```sh
sudo curl -fsSL "https://go.packager.io/srv/zammad/zammad/stable/installer/debian/12.list" \
  -o /etc/apt/sources.list.d/zammad.list
```

Debian 13:

```sh
sudo curl -fsSL "https://go.packager.io/srv/zammad/zammad/stable/installer/debian/13.list" \
  -o /etc/apt/sources.list.d/zammad.list
```

Ubuntu 22.04:

```sh
sudo curl -fsSL "https://go.packager.io/srv/zammad/zammad/stable/installer/ubuntu/22.04.list" \
  -o /etc/apt/sources.list.d/zammad.list
```

Ubuntu 24.04:

```sh
sudo curl -fsSL "https://go.packager.io/srv/zammad/zammad/stable/installer/ubuntu/24.04.list" \
  -o /etc/apt/sources.list.d/zammad.list
```

Ubuntu 26.04:

```sh
sudo curl -fsSL "https://go.packager.io/srv/zammad/zammad/stable/installer/ubuntu/26.04.list" \
  -o /etc/apt/sources.list.d/zammad.list
```

### Install Zammad

```sh
sudo apt update && sudo apt install zammad
```

### Start Zammad

```sh
sudo systemctl start zammad
```

### Configure Zammad

If Elasticsearch was newly installed in the steps above, use the default endpoint, credentials, and certificate path shown below. If an existing installation was reused, use that node's actual endpoint, credentials, and CA settings instead; do not assume automatic security setup or that `/etc/elasticsearch/certs/http_ca.crt` exists.

Set the Elasticsearch server address:

```sh
zammad run rails r "Setting.set('es_url', 'https://localhost:9200')"
```

Set Elasticsearch user:

```sh
zammad run rails r "Setting.set('es_user', 'elastic')"
```

Set Elasticsearch password. Replace `<password>` with the one you got during the installation of Elasticsearch (or the password of the reused node).

Resetting the `elastic` password changes it for all clients that use this account, and those clients fail authentication until updated. For a reused node, use the existing credentials or create a separate account for Zammad. Reset `elastic` with `/usr/share/elasticsearch/bin/elasticsearch-reset-password -u elastic` only after the owners of the other clients agree.

```sh
zammad run rails r "Setting.set('es_password', '<password>')"
```

### Add Elasticsearch Certificate to Zammad

```sh
sudo cat /etc/elasticsearch/certs/http_ca.crt | zammad run rails r 'SSLCertificate.create!(certificate: STDIN.read)'
```

For a reused installation, use the CA certificate path configured on that node instead, or skip this step if TLS is not used.

### Initial Rebuild of Elasticsearch Search Index

```sh
zammad run rake zammad:searchindex:rebuild
```

### Verify Zammad Is Running

Open `localhost` and make sure you can see Zammad's setup screen.

EXECUTE NOW: Complete the above TODO list to achieve a successful installation of Zammad.

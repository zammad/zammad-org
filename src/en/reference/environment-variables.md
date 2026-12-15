---
title: Environment variables
order: 3
---

# Environment variables

Find the most important environment variables below with default values (as <Badge type="tip" text="badge" />), if
applicable. The variables for Docker and package based installations can be different in some cases. You can find
another badge appended to variable names with the following meaning:

- Only available for Docker installations: ::d::
- Only available for package installations: ::p::
- Available for both installation variants: without badge

::: tip

If you want to use a `.env` file in Docker Compose deployments, you can use the provided `.env.dist` file and copy it
to `.env`. That way it will be picked up by Docker Compose automatically and not overwritten during updates.

:::

## Miscellaneous

`GPG_PATH` ::p::
: Defines the path of your GPG installation. Only needed if you want to use different versions of PGP or if your PGP
  installation differs from the standard installation.

`RAILS_LOG_TO_STDOUT` ::p::
: This setting can be overwritten during update on package installations. Use `enabled` to turn this option on only
  until the next update. Use `true` to turn it on permanently.

`ZAMMAD_SAFE_MODE` ::p::
: Be careful when running Zammad commands on production systems in safe mode. While it may allow an escape hatch for
  certain commands, it has a potential to break regular Zammad operations.

`ZAMMAD_BIND_IP` ::p:: <Badge type="tip" text="127.0.0.1" />
:
  The IP address that the web server is bound to.

`S3_URL` ::p::
: Allows you to provide your S3 storage provider configuration. Example for value:
  `https://key:secret@s3.eu-central-1.amazonaws.com/zammad-storage-bucket?region=eu-central-1&force_path_style=true`

## Zammad

`VERSION` ::d:: <Badge type="tip" text="current stable version of Zammad" />
: Allows customization of the Zammad image tag. Example: `6.3.1-54`. This default version may be increased when you
  update your Zammad Docker stack. Please see the
  [example env file](https://github.com/zammad/zammad-docker-compose/blob/master/.env.dist){target=_blank}
  for more details on this variable.

`AUTOWIZARD_JSON` ::d::
: This variable allows you to provide initial configuration data for your instance. Autowizard JSON is out of scope of
  this documentation, however
  [this example file](https://github.com/zammad/zammad/blob/stable/contrib/auto_wizard_example.json){target=_blank}
  should help.

`ZAMMAD_HTTP_TYPE`
:
  Set the http type for your instance. Possible values are `http` and `https`.

`ZAMMAD_FQDN`
:
  Set the FQDN for your instance.

`RAILS_TRUSTED_PROXIES` <Badge type="tip" text="127.0.0.1,::1" />
: This setting is important for the correct detection of client IP addresses and features based on it, like rate
  limiting.

  By default, Zammad trusts localhost proxies only. Any additional proxy servers will have to be added here,
  by IP address (if static) or by host name. Host names are resolved during the start of Zammad, so that a restart is
  required whenever the IP address of a proxy server changes.

  Note that in Docker context, Zammad may see the network   gateway IP address instead of the actual proxy server
  IP address, if it is placed in another network.

  The same list decides which address Zammad treats as the client's, and single sign-on checks that address against
  the **Allowed SSO IP addresses** setting, see [Single sign-on with Kerberos](/en/tutorials/sso-kerberos).

`ZAMMAD_MANAGE_SESSIONS_JOBS_WORKERS` <Badge type="tip" text="0" />
: Allows to fork the job that dispatches the session jobs to their workers to a child process. Allowed value to enable
  it: `1`. Enabling this adds a database-connected worker process, see [Performance tuning](#performance-tuning).

`ZAMMAD_PROCESS_DELAYED_AI_JOBS_WORKERS` <Badge type="tip" text="0" />
: Such a worker handles Zammad’s AI requests and fetches the responses from the configured AI provider. This variable
  allows you to specify the number of workers to run simultaneously. `0` means a thread in the main process is used, `1`
  means a separate worker gets spawned, etc. The maximum number of workers is `16`. See also
  `ZAMMAD_PROCESS_DELAYED_AI_JOBS_WORKERS_THREADS`.

  Self hosted AI users should be careful in increasing it, your AI service might collapse. For AI cloud service users
  with a big Zammad instance, it could make sense to increase it to have some kind of parallelization. Each spawned
  worker process requires additional PostgreSQL connections, see [Performance tuning](#performance-tuning).

`ZAMMAD_PROCESS_DELAYED_AI_JOBS_WORKERS_THREADS` <Badge type="tip" text="5" />
: How many threads should be processed by a **single** AI worker (if you run more than one worker process, it gets
  multiplied). This may speed up the AI processing, but be aware that a Ruby worker can only span across 1 core anyway.
  The maximum number of threads is `16`.

`ZAMMAD_PROCESS_DELAYED_COMMUNICATION_INBOUND_JOBS_WORKERS` <Badge type="tip" text="0" />
: Allows concurrent fetching of inbound communication channels. Useful if you have many channels and/or mailboxes added.
  `0` means a thread in the main process is used, `1` means a separate worker gets spawned, etc. The maximum number of
  workers is `16`. Each spawned worker process requires additional PostgreSQL connections, see
  [Performance tuning](#performance-tuning).

`ZAMMAD_PROCESS_DELAYED_COMMUNICATION_INBOUND_JOBS_WORKER_THREADS` <Badge type="tip" text="1" />
: Threads used for fetching inbound communication channels. How many threads should be processed by a **single** inbound
  jobs worker (if you run more than one worker process, it gets multiplied). The maximum number of threads is `16`.

`MEMCACHE_SERVERS` <Badge type="tip" text="Docker: zammad-memcached:11211" /> <Badge type="tip" text="Package: unset" />
: Provide your own Memcached instance to Zammad if you already have one. The package installation fallback is
  `/opt/zammad/tmp/cache*`.

`REDIS_URL` <Badge type="tip" text="Docker: redis://zammad-redis:6379" /> <Badge type="tip" text="Package: unset" />
: Provide your own Redis instance if you already have one. The package installation fallback is
  `/opt/zammad/tmp/websocket_*`. See [Redis Variables](/en/reference/redis) for a Sentinel setup.

`LD_PRELOAD` <Badge type="tip" text="libjemalloc.so.2" /> ::p::
: Preloads a shared library for all Zammad processes. Package installations use it to enable
  [jemalloc](/en/reference/memory-allocator) as memory allocator and set it automatically if the library is present on
  your system. This variable is managed by the package install script and may be overwritten during updates.

`ZAMMAD_USE_JEMALLOC` ::p::
: Set to `no` to opt out of [jemalloc](/en/reference/memory-allocator) as memory allocator. Takes effect on the next
  package installation or upgrade. Unset it to opt back in; any value other than `no` re-enables `jemalloc` on the
  next package installation or upgrade.

## Elasticsearch

`ELASTICSEARCH_ENABLED` ::d:: <Badge type="tip" text="true" />
: Setting this variable to false will allow you to run your Zammad without Elasticsearch. Please note that we strongly
  advise **against** doing so.

`ELASTICSEARCH_HOST` ::d:: <Badge type="tip" text="zammad-elasticsearch" />
:
  Provide a host name or address to your external Elasticsearch cluster.

`ELASTICSEARCH_PORT` ::d:: <Badge type="tip" text="9200" />
:
  Provide a different port for Elasticsearch if needed.

`ELASTICSEARCH_SCHEMA` ::d:: <Badge type="tip" text="http" />
:
  Change it to `https` if your Elasticsearch cluster is configured to use SSL.

`ELASTICSEARCH_NAMESPACE` ::d:: <Badge type="tip" text="zammad" />
:
  With this name space all Zammad related indexes will be created. Change this if you're using external clusters.

`ELASTICSEARCH_REINDEX` ::d::
: The searchindex automatically gets rebuilt when no index can be detected. If you need to rebuild the searchindex
  manually, either set this variable to `true` or run the reindex command via Docker manually.

`ELASTICSEARCH_SSL_VERIFY` ::d:: <Badge type="tip" text="true" />
: Allows you to let the Compose scripts ignore self signed SSL certificates for your Elasticsearch installation if
  needed.

`ELASTICSEARCH_HEAP_SIZE` ::d:: <Badge type="tip" text="1G" />
: Set the available memory for Elasticsearch. If you face issues with ES and its performance, you should increase this
  value to a reasonable size.

## PostgreSQL

::: tip
Variables for Docker and package installation are partially different. Check the limitation badge and make sure to pick
the right one. The both variables at the end of the list are valid for both installation types.
:::

`POSTGRESQL_HOST` ::p:: <Badge type="tip" text="zammad-postgresql" />
: Host name or IP address of your PostgreSQL server. In case you use an IPv6 address, enclose the address in square
  brackets (e.g. `[2001:db8::2]`).

`POSTGRESQL_PORT` ::p:: <Badge type="tip" text="5432" />
:
  Adjust the port of your PostgreSQL server.

`POSTGRESQL_USER` ::p:: <Badge type="tip" text="zammad" />
:
  The database user for Zammad.

`POSTGRESQL_PASS` ::p:: <Badge type="tip" text="zammad" />
:
  The password of Zammad's database user.

`POSTGRESQL_DB` ::p:: <Badge type="tip" text="zammad_production" />
:
  Zammad's database to use.

`POSTGRES_HOST` ::d:: <Badge type="tip" text="zammad-postgresql" />
: Host name or IP address of your PostgreSQL server. In case you use an IPv6 address, enclose the address in square
  brackets (e.g. `[2001:db8::2]`).

`POSTGRES_PORT` ::d:: <Badge type="tip" text="5432" />
:
  Adjust the port of your PostgreSQL server.

`POSTGRES_USER` ::d:: <Badge type="tip" text="zammad" />
:
  The database user for Zammad.

`POSTGRES_PASS` ::d:: <Badge type="tip" text="zammad" />
:
  The password of Zammad's database user.

`POSTGRES_DB` ::d:: <Badge type="tip" text="zammad_production" />
:
  Zammad's database to use.

`POSTGRES_MAX_CONNECTIONS` ::d:: <Badge type="tip" text="200" />
: Maximum number of concurrent client connections allowed by the bundled PostgreSQL service (passed via
  `-c max_connections`). An unmodified Zammad stack needs `150` connections for its three long-lived Rails processes,
  which exceeds PostgreSQL's upstream default of `100`. Setting `200` by default leaves `47` usable slots above the
  `150` the stack needs (PostgreSQL keeps `3` of the `200` for superusers, leaving `197` usable) for transient tasks
  such as `zammad-init` and `zammad-backup`.

  Because this value is passed on the command line, it overrides any `max_connections` setting tuned inside the
  PostgreSQL data volume, so manual changes in `postgresql.conf` stop applying once the updated stack starts. See
  [PostgreSQL connections](/en/get-started/installation/docker#postgresql-connections) for how to calculate, change
  and verify this limit.

`POSTGRESQL_OPTIONS` <Badge type="tip" text="?pool=50" />
:
  Additional PostgreSQL params to be appended to the database URI.

`POSTGRESQL_DB_CREATE` <Badge type="tip" text="true" />
: By default, Zammad creates the required database. On already existing database servers, the default might be
  troublesome.

## Nginx

`NGINX_EXPOSE_PORT` ::d:: <Badge type="tip" text="8080" />
: The port to be exposed for accessing the Zammad stack from outside. Change this to another value if you already have
  an existing service listening on this port.

`NGINX_PORT` ::d:: <Badge type="tip" text="8080" />
:
  The internal port the Nginx service will listen on.

`NGINX_SERVER_NAME` ::d:: <Badge type="tip" text="_" />
:
  By default, the Nginx container of Zammad will respond to all request. You can provide your IP / FQDN if you want to.

`NGINX_SERVER_SCHEME` ::d:: <Badge type="tip" text="$scheme" />
: If the Nginx container for Zammad **is not** the upstream server (aka you're using another proxy in front of Nginx)
  `$scheme` may be wrong. You can set the correct scheme `http` or `https` if needed. Set this if you face a
  `CSRF Token Verification Failed` error.

`NGINX_CLIENT_MAX_BODY_SIZE` ::d::
:
  Define the maximum size of data that a client can send to the server.

`ZAMMAD_RAILSSERVER_HOST` ::d:: <Badge type="tip" text="zammad-railsserver" />
:
  Host name of the Rails server container.

`ZAMMAD_RAILSSERVER_PORT` ::d:: <Badge type="tip" text="3000" />
:
  Port of Zammad's Rails server.

`ZAMMAD_RAILS_PORT` ::p:: <Badge type="tip" text="3000" />
:
  Port of Zammad's Rails server.

`ZAMMAD_WEBSOCKET_HOST` ::d:: <Badge type="tip" text="zammad-websocket" />
:
  Host name of Zammad's WebSocket server.

`ZAMMAD_WEBSOCKET_PORT` ::d:: <Badge type="tip" text="6042" />
:
  Port of Zammad's WebSocket server.

## Performance tuning

Each of below settings comes with its own tradeoffs. There are no recommended values here; the optimal configuration
depends on your system's resources and typical application load.

Proceed with caution; when adjusting any of these settings, there is a point at which performance will begin to degrade
rather than improve, or other problems will begin to emerge.

Below settings spawn additional Zammad processes and can consume all available PostgreSQL connections if you do
not raise the database limit at the same time. By default, each physical Zammad Rails process uses a connection pool of
`50` connections (set via `POSTGRESQL_OPTIONS`):

```text
max_connections = connection_pool_size * total_zammad_processes
                  + superuser_reserved_connections
                  + reserved_connections
```

`superuser_reserved_connections` and `reserved_connections` are PostgreSQL's settings of the same name (default `3`
and `0`). The Zammad role cannot use `reserved_connections` slots unless it is granted
`pg_use_reserved_connections`. The result is a minimum: leave additional headroom for transient processes such as
`zammad-init` and `zammad-backup`, which open a connection pool of their own while running.

Count `total_zammad_processes` as:

- **Web server processes:** number of `zammad-railsserver` instances multiplied by `ZAMMAD_WEB_CONCURRENCY` (minimum
  `1`, `auto` starts one process per available CPU, at least `1`).
- **Background worker processes:** `1` main process plus the sum of `ZAMMAD_MANAGE_SESSIONS_JOBS_WORKERS`,
  `ZAMMAD_PROCESS_SESSIONS_JOBS_WORKERS`, `ZAMMAD_PROCESS_SCHEDULED_JOBS_WORKERS`,
  `ZAMMAD_PROCESS_DELAYED_JOBS_WORKERS`, `ZAMMAD_PROCESS_DELAYED_AI_JOBS_WORKERS` and
  `ZAMMAD_PROCESS_DELAYED_COMMUNICATION_INBOUND_JOBS_WORKERS`.
- **WebSocket server:** `1` process.
- **Other concurrent processes:** any scheduled cronjobs or manual `rails` commands running at the same time.

With the default pool size of `50`, each additional web worker or background worker process adds up to `50` potential
PostgreSQL connections. For example, setting `ZAMMAD_WEB_CONCURRENCY=2` and `ZAMMAD_PROCESS_DELAYED_JOBS_WORKERS=1`
adds `2` processes (`100` extra connections) on top of the unmodified baseline. Thread settings such as
`ZAMMAD_PROCESS_DELAYED_JOBS_WORKER_THREADS` do not add extra processes.

After changing any worker or web concurrency setting, calculate the Zammad process requirement with
`bundle exec rake zammad:db:max_connections`, add the reserved slots and headroom, and update PostgreSQL accordingly:

- For Docker Compose deployments, set `POSTGRES_MAX_CONNECTIONS` as explained in
  [PostgreSQL connections](/en/get-started/installation/docker#postgresql-connections).
- For package or source installations, see [Configure database server](config-db-server).

`ZAMMAD_WEB_CONCURRENCY`
: Allows spawning `n` workers to allow more simultaneous connections for Zammad's web UI. The value `auto` (lowercase)
  spawns one worker process per available processor, with fractional CPU limits rounded down. If the available
  processor count is below one, Puma runs in single mode with no worker process. Set an explicit worker count if you
  need worker processes. Setting this to `2` or higher, or to `auto` with more than one available processor, increases
  required PostgreSQL connections, see the calculation above. In case you applied
  [Docker hardware resource limits](docker-compose-scenarios#limit-resources), set the zammad-railsserver's CPU limit
  to a numeric value: for `auto`, choose the CPU limit matching the number of worker processes you want; for an
  explicit worker count, match the CPU limit to that count.

`ZAMMAD_PROCESS_SESSIONS_JOBS_WORKERS`
: How many processes of the session worker to run at a time. Increasing this value can speed up background jobs (like
  the scheduler) when many users are on Zammad at once. However, it is not useful to adjust this setting if you have
  less than 40 active users at a time. Increasing the amount of these processes can consume a lot of resources!

  In case you applied [Docker hardware resource limits](docker-compose-scenarios#limit-resources), the zammad-scheduler
  CPU setting should match the sum of all worker settings variables.

`ZAMMAD_PROCESS_SCHEDULED_JOBS_WORKERS`
: Allows spawning `1` independent scheduled jobs worker to release pressure from Zammad's background worker. Maximum
  number of workers: `1`.

  In case you applied [Docker hardware resource limits](docker-compose-scenarios#limit-resources), the zammad-scheduler
  CPU setting should match the sum of all worker settings variables.

`ZAMMAD_PROCESS_DELAYED_JOBS_WORKERS`
: Allows spawning `n` worker processes to release pressure from Zammad’s background worker. `0` means a thread in the
  main process is used, `1` means a separate worker gets spawned, etc. The maximum number of workers is `16`.

  In case you applied [Docker hardware resource limits](docker-compose-scenarios#limit-resources), the zammad-scheduler
  CPU setting should match the sum of all worker settings variables.

`ZAMMAD_PROCESS_DELAYED_JOBS_WORKER_THREADS`
: Threads used by **one** delayed jobs worker process (if you have more than one worker process, it is multiplied by
  their amount). The maximum number of threads is `16`.

## HTTP client settings

Global HTTP timeout settings. These variables control the default timeout behavior for Zammad's internal HTTP client
when connecting to external services (e.g. OAuth providers, webhooks, or integrations).

`ZAMMAD_HTTP_OPEN_TIMEOUT` <Badge type="tip" text="30" />
: Defines the maximum time in seconds to wait for a connection to be
  established with a remote server (e.g. if you have a slow connection).

`ZAMMAD_HTTP_READ_TIMEOUT` <Badge type="tip" text="60" />
: Defines the maximum time in seconds to wait for a response after a connection has been established (e.g. if you have
  a slow connection or slow response times on external side).

`ZAMMAD_HTTP_TOTAL_TIMEOUT` <Badge type="tip" text="60" />
: Defines the maximum total time in seconds for the complete HTTP request, wrapping connection establishment and
  response read. This is an additional hard ceiling on top of `ZAMMAD_HTTP_OPEN_TIMEOUT` and
  `ZAMMAD_HTTP_READ_TIMEOUT`.

## How to set environment variables

It depends on how you installed Zammad (package, Docker). Either set it via `zammad config` command as you can see
below, use your system's way of setting variables via command line (e.g. `export VARIABLE=value)`, place an `.env` file
in the directory or even use a graphical Docker front end to define them for a Docker installation.

Examples for package installations:

Set OPTION to "value":

``` sh
zammad config:set OPTION=value
```

Get OPTION:

``` sh
zammad config:get OPTION
```

Unset OPTION:

``` sh
zammad config:unset OPTION
```

Restart Zammad after changing settings:

``` sh
sudo systemctl restart zammad
```

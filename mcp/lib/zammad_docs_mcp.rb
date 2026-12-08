# frozen_string_literal: true

require 'json'
require 'mcp'

# Read-only MCP server over the Zammad documentation: searches the Typesense
# index of the site and reads the navigation, pages and glossary the build
# writes for agents. See README.md and
# https://github.com/zammad/zammad-org/issues/239.
module ZammadDocsMcp
  VERSION = '1.0.0'

  # The languages of the site, from `locales.json` at the root of the
  # repository, the one place that lists them (in the image, `LOCALES_FILE`
  # points to its copy, see Dockerfile). Read when the server loads: the tool
  # schemas list the languages.
  LOCALES_FILE = ENV.fetch('LOCALES_FILE') { File.expand_path('../../locales.json', __dir__) }

  locales = JSON.parse(File.read(LOCALES_FILE, encoding: 'UTF-8')).fetch('locales')

  # Codes of those languages, in the order of the language switcher.
  LOCALES = locales.map { |locale| locale.fetch('code') }.freeze

  # Names of those languages in English, for anything that shows the list to a
  # client (the server instructions, the `locale` description of the tools).
  LOCALE_NAMES = locales.to_h { |locale| [locale.fetch('code'), locale.fetch('name')] }.freeze

  # Language that answers when another one has no result.
  FALLBACK_LOCALE = 'en'
end

require_relative 'zammad_docs_mcp/config'
require_relative 'zammad_docs_mcp/typesense'
require_relative 'zammad_docs_mcp/content'
require_relative 'zammad_docs_mcp/call_log'
require_relative 'zammad_docs_mcp/context'
require_relative 'zammad_docs_mcp/search'
require_relative 'zammad_docs_mcp/pages'
require_relative 'zammad_docs_mcp/glossary'
require_relative 'zammad_docs_mcp/tools/base'
require_relative 'zammad_docs_mcp/tools/search_docs'
require_relative 'zammad_docs_mcp/tools/get_page'
require_relative 'zammad_docs_mcp/tools/list_sections'
require_relative 'zammad_docs_mcp/tools/get_glossary_term'
require_relative 'zammad_docs_mcp/server'
require_relative 'zammad_docs_mcp/app'

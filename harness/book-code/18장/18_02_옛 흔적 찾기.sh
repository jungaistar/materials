grep -rnE 'TeamCreate|TeamDelete|team_name|to: "all"|EXPERIMENTAL_AGENT_TEAMS|model: "?opus' \
  .claude CLAUDE.md README.md
ls .claude/commands

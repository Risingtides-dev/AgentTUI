package agents

// AgentConfig represents the configuration for an AI agent loaded from a markdown file
// with YAML frontmatter.
type AgentConfig struct {
	// Name is derived from the filename (without .md extension)
	Name string

	// FilePath is the full path to the agent configuration file
	FilePath string

	// Description provides a brief summary of the agent's purpose
	Description string `yaml:"description"`

	// Mode specifies the agent's execution mode (e.g., "subagent", "primary")
	Mode string `yaml:"mode"`

	// MaxSteps limits the number of steps the agent can take
	MaxSteps int `yaml:"maxSteps"`

	// Tools maps tool names to their enabled/disabled state
	Tools map[string]bool `yaml:"tools"`

	// Permissions maps tool names to permission levels ("allow", "deny", "ask")
	Permissions map[string]string `yaml:"permission"`

	// SystemPrompt contains the markdown body after the frontmatter
	// This is the agent's system instructions
	SystemPrompt string `yaml:"-"`
}

// DefaultAgentConfig returns an AgentConfig with sensible defaults.
func DefaultAgentConfig() AgentConfig {
	return AgentConfig{
		Mode:        "subagent",
		MaxSteps:    25,
		Tools:       make(map[string]bool),
		Permissions: make(map[string]string),
	}
}

// IsToolEnabled checks if a specific tool is enabled for this agent.
// Returns false if the tool is not explicitly configured.
func (c *AgentConfig) IsToolEnabled(tool string) bool {
	if c.Tools == nil {
		return false
	}
	enabled, exists := c.Tools[tool]
	return exists && enabled
}

// GetPermission returns the permission level for a tool.
// Returns "ask" as the default if not explicitly configured.
func (c *AgentConfig) GetPermission(tool string) string {
	if c.Permissions == nil {
		return "ask"
	}
	if perm, exists := c.Permissions[tool]; exists {
		return perm
	}
	return "ask"
}

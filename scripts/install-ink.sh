#!/usr/bin/env bash
#
# install-ink.sh - Install Ink and related dependencies
#
# This script installs the recommended UI framework (Ink) for AgentTUI.
# See docs/UI_INVESTIGATION_REPORT.md for details.
#

set -e

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Installing Ink (Recommended UI Framework)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "This will install:"
echo "  • ink - React for CLIs"
echo "  • react - Required peer dependency"
echo "  • ink-text-input - Text input component"
echo "  • ink-spinner - Loading spinner"
echo "  • ink-select-input - Selection lists"
echo "  • ink-testing-library - Testing utilities (dev)"
echo ""
echo "See: docs/UI_INVESTIGATION_REPORT.md for rationale"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Detect package manager
if command -v bun &> /dev/null; then
    PKG_MGR="bun"
    ADD_CMD="bun add"
    ADD_DEV_CMD="bun add -d"
elif command -v npm &> /dev/null; then
    PKG_MGR="npm"
    ADD_CMD="npm install"
    ADD_DEV_CMD="npm install --save-dev"
else
    echo "❌ Error: No package manager found (need npm or bun)"
    exit 1
fi

echo "Using package manager: $PKG_MGR"
echo ""

# Install core dependencies
echo "📦 Installing core dependencies..."
$ADD_CMD ink@^4.4.1 react@^18.2.0

echo ""
echo "📦 Installing UI components..."
$ADD_CMD ink-text-input@^5.0.1 ink-spinner@^5.0.0 ink-select-input@^5.0.0

echo ""
echo "📦 Installing dev dependencies..."
$ADD_DEV_CMD @types/react@^18.2.0 ink-testing-library@^3.0.0

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  ✅ Installation Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Next steps:"
echo ""
echo "  1. Test the prototype:"
echo "     $ tsx examples/ink-prototype.tsx"
echo ""
echo "  2. Read the migration guide:"
echo "     $ cat docs/UI_MIGRATION_GUIDE.md"
echo ""
echo "  3. Start implementing:"
echo "     $ npm run dev"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

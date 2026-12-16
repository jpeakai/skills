# Pin TMPDIR for everything make runs: tests, installs and checks.
# The folder is node_modules/.cache/tmp at the repository root, the one the agent
# hooks prescribe, so every test sees a temporary folder inside a git work tree.
# A test that assumes its temporary folder is outside any repository then fails
# for every caller. `override` beats the environment, `make -e`, `make TMPDIR=...`
# and MAKEFLAGS, so no caller can change a result.
TEST_TMPDIR := $(abspath $(MAKE_DIR)/../node_modules/.cache/tmp)
override export TMPDIR := $(TEST_TMPDIR)
$(shell mkdir -p $(TEST_TMPDIR))

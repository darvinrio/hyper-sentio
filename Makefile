PROJECTS_DIR := projects

PROJECTS := $(wildcard $(PROJECTS_DIR)/*)

.PHONY: all $(PROJECTS)

all: $(PROJECTS)

$(PROJECTS):
	cd $@ && rm -rf src/types src/schema && yarn install && yarn build

%:
	cd $(PROJECTS_DIR)/$@ && rm -rf src/types src/schema && yarn install && yarn build

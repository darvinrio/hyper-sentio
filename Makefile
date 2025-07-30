PROJECT_DIRS := portfolio yield
PROJECTS := $(foreach dir,$(PROJECT_DIRS),$(wildcard $(dir)/*))

.PHONY: all clean $(PROJECTS)

all: $(PROJECTS)

$(PROJECTS):
	cd $@ && rm -rf src/types src/schema && yarn install && yarn build

# Usage: make portfolio/balancer or make yield/dim-dash
%:
	@if [ -d "portfolio/$@" ]; then \
		cd portfolio/$@ && rm -rf src/types src/schema && yarn install && yarn build; \
	elif [ -d "yield/$@" ]; then \
		cd yield/$@ && rm -rf src/types src/schema && yarn install && yarn build; \
	else \
		echo "Project '$@' not found in portfolio/ or yield/"; \
		exit 1; \
	fi

clean:
	find $(PROJECT_DIRS) -type d -name 'src/types' -o -name 'src/schema' | xargs rm -rf

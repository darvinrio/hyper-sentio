PROJECT_DIRS := portfolio yield
PROJECTS := $(foreach dir,$(PROJECT_DIRS),$(wildcard $(dir)/*))

.PHONY: all clean swentio-utils $(PROJECTS)

all: swentio-utils $(PROJECTS)

swentio-utils:
	cd swentio-utils && rm -rf dist src/types src/schema && yarn install && yarn build

$(PROJECTS):
	cd $@ && rm -rf src/types src/schema && yarn install && yarn build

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
	rm -rf swentio-utils/dist

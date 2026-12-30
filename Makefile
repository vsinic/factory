.PHONY: image push
IMAGE ?= ghcr.io/vsinic/factory
PLATFORM ?= linux/amd64
SHA := $(shell git rev-parse HEAD)

image:
	docker buildx build --platform $(PLATFORM) --load -t $(IMAGE):latest -t $(IMAGE):$(SHA) .

push: image
	docker push $(IMAGE):$(SHA)
	docker push $(IMAGE):latest

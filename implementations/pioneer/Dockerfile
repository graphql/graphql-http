FROM swift:6.4.4
WORKDIR /root
RUN apt update
RUN apt install curl -y
COPY ./Package.* ./
RUN swift package resolve
COPY ./Sources ./Sources
RUN swift build -c release -j 4

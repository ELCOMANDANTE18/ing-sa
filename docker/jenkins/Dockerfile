# Jenkins con los plugins y el job del proyecto ya configurados
FROM jenkins/jenkins:2.580.3-lts-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt
COPY casc.yaml /usr/share/jenkins/casc.yaml
ENV CASC_JENKINS_CONFIG=/usr/share/jenkins/casc.yaml
# Sin asistente inicial: la configuración viene de casc.yaml
ENV JAVA_OPTS="-Djenkins.install.runSetupWizard=false"

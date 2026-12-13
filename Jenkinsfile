// Integración continua (consigna §9). Jenkins se levanta con docker/jenkins.yml.
pipeline {
    agent any

    options {
        skipDefaultCheckout()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timeout(time: 40, unit: 'MINUTES')
    }

    triggers {
        pollSCM('H/5 * * * *')
    }

    environment {
        IMAGE = "${env.KANBAN_IMAGE_REPO ?: 'docker.io/elvictorbgimenez/kanban'}"
        // El pipeline no corre Cypress: no hace falta descargar su navegador
        CYPRESS_INSTALL_BINARY = '0'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Unit tests') {
            steps {
                sh './mvnw -ntp -Dskip.installnodenpm -Dskip.npm clean test'
            }
            post {
                always {
                    junit 'target/surefire-reports/TEST-*.xml'
                }
            }
        }

        stage('Build prod') {
            steps {
                sh './mvnw -ntp -Pprod clean package -DskipTests'
            }
        }

        stage('Docker image') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials',
                                                  usernameVariable: 'DOCKERHUB_USER',
                                                  passwordVariable: 'DOCKERHUB_TOKEN')]) {
                    // Comillas simples: el token lo resuelve la shell y no queda escrito en el script
                    sh '''./mvnw -ntp -Pprod jib:build \
                        -Djib.to.image="$IMAGE:$BUILD_NUMBER" \
                        -Djib.to.tags=latest \
                        -Djib.to.auth.username="$DOCKERHUB_USER" \
                        -Djib.to.auth.password="$DOCKERHUB_TOKEN"'''
                }
            }
        }
    }
}

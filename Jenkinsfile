pipeline {
    agent any

    options {
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '10'))
        skipDefaultCheckout(true)
    }

    environment {
        IMAGE_NAME = 'cinepulse-movie-hub'
        IMAGE_TAG  = "${env.BUILD_NUMBER}"
        CONTAINER  = 'cinepulse-movie-hub'
        HOST_PORT  = '8080'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build image') {
            steps {
                sh 'docker build --pull -t $IMAGE_NAME:$IMAGE_TAG -t $IMAGE_NAME:latest .'
                sh 'docker images $IMAGE_NAME'
            }
        }

        stage('Smoke test') {
            steps {
                sh '''
                    set -e
                    docker rm -f "$CONTAINER-test" >/dev/null 2>&1 || true
                    docker run -d --name "$CONTAINER-test" -p 8081:80 "$IMAGE_NAME:$IMAGE_TAG"

                    echo "Waiting for the container to answer..."
                    for i in $(seq 1 30); do
                        if curl -fsS http://127.0.0.1:8081/ >/dev/null 2>&1; then
                            echo "Container is up"
                            break
                        fi
                        sleep 2
                    done

                    echo "Checking the page, the stylesheet and a poster..."
                    curl -fsS http://127.0.0.1:8081/ | grep -q "CinePulse"
                    curl -fsS -o /dev/null http://127.0.0.1:8081/styles.css
                    curl -fsS -o /dev/null http://127.0.0.1:8081/script.js
                    curl -fsS -o /dev/null http://127.0.0.1:8081/images/maula-jatt.jpg
                    curl -fsS -o /dev/null http://127.0.0.1:8081/images/inside-out-2.jpg
                    echo "Smoke test passed"
                '''
            }
            post {
                always {
                    sh 'docker rm -f "$CONTAINER-test" >/dev/null 2>&1 || true'
                }
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    set -e
                    docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
                    docker run -d --name "$CONTAINER" --restart unless-stopped \
                        -p "$HOST_PORT":80 "$IMAGE_NAME:$IMAGE_TAG"

                    for i in $(seq 1 30); do
                        if curl -fsS "http://127.0.0.1:$HOST_PORT/" >/dev/null 2>&1; then
                            echo "Deployed on http://localhost:$HOST_PORT"
                            exit 0
                        fi
                        sleep 2
                    done

                    echo "Deployment did not answer within 60 seconds" >&2
                    docker logs --tail 50 "$CONTAINER" || true
                    exit 1
                '''
            }
        }
    }

    post {
        success {
            echo 'Pipeline finished: image built, tested and running on port 8080.'
        }
        failure {
            sh 'docker rm -f "$CONTAINER" >/dev/null 2>&1 || true'
        }
        always {
            sh 'docker ps --filter "name=cinepulse" || true'
        }
    }
}

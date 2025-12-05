def nodeLabel = 'b2bi-build-03'
def mailingList = 'pradeep.k@precisely.com,rajat.ninawe@precisely.com,shailendra.singh@precisely.com,ankit.kesari@precisely.com,meena.mehta@precisely.com,pritam.chaudhary@precisely.com'

pipeline {
    agent { label nodeLabel }

    parameters {
         string(name: 'BLACKDUCK_PROJECT', defaultValue: 'B2Bi', description: 'The name of the Blackduck project')
         string(name: 'BLACKDUCK_PROJECT_VERSION', defaultValue: 'CommonUI1.0', description: 'The version of the Blackduck project')
         string(name: 'BLACKDUCK_PROJECT_PHASE', defaultValue: 'development', description: 'The phase of the Blackduck project')
         string(name: 'CHECKMARX_PROJECT', defaultValue: 'B2Bi UI Shared', description: 'The name of the Checkmarx project')
         choice(name: 'RUN_CHECKMARX_SCAN', choices: ['true', 'false'], description: 'Run Checkmarx Scan')
         choice(name: 'RUN_BLACKDUCK_SCAN', choices: ['false', 'true'], description: 'Run Blackduck Scan')
    }

    stages {

        stage('Run Checkmarx Scan') {
            when { expression { return params.RUN_CHECKMARX_SCAN == 'true' && (env.GIT_BRANCH ==~ /^staging\/.*/ || env.GIT_BRANCH == 'master')  } }
            steps {
                script {
                    step([$class: 'CxScanBuilder', 
                          comment: '', 
                          configAsCode: true, 
                          credentialsId: '', 
                          customFields: '', 
                          excludeFolders: '', 
                          exclusionsSetting: 'global', 
                          failBuildOnNewResults: false, 
                          failBuildOnNewSeverity: 'CRITICAL', 
                          filterPattern: '''!**/_cvs/**/*, !**/.svn/**/*, !**/.hg/**/*, !**/.git/**/*, !**/.bzr/**/*,
                                         !**/.gitgnore/**/*, !**/.gradle/**/*, !**/.checkstyle/**/*, !**/.classpath/**/*, !**/bin/**/*,
                                         !**/obj/**/*, !**/backup/**/*, !**/.idea/**/*, !**/*.DS_Store, !**/*.ipr, !**/*.iws,
                                         !**/*.bak, !**/*.tmp, !**/*.aac, !**/*.aif, !**/*.iff, !**/*.m3u, !**/*.mid, !**/*.mp3,
                                         !**/*.mpa, !**/*.ra, !**/*.wav, !**/*.wma, !**/*.3g2, !**/*.3gp, !**/*.asf, !**/*.asx,
                                         !**/*.avi, !**/*.flv, !**/*.mov, !**/*.mp4, !**/*.mpg, !**/*.rm, !**/*.swf, !**/*.vob,
                                         !**/*.wmv, !**/*.bmp, !**/*.gif, !**/*.jpg, !**/*.png, !**/*.psd, !**/*.tif, !**/*.swf,
                                         !**/*.jar, !**/*.zip, !**/*.rar, !**/*.exe, !**/*.dll, !**/*.pdb, !**/*.7z, !**/*.gz,
                                         !**/*.tar.gz, !**/*.tar, !**/*.gz, !**/*.ahtm, !**/*.ahtml, !**/*.fhtml, !**/*.hdm,
                                         !**/*.hdml, !**/*.hsql, !**/*.ht, !**/*.hta, !**/*.htc, !**/*.htd, !**/*.war, !**/*.ear,
                                         !**/*.htmls, !**/*.ihtml, !**/*.mht, !**/*.mhtm, !**/*.mhtml, !**/*.ssi, !**/*.stm,
                                         !**/*.bin,!**/*.lock,!**/*.svg,!**/*.obj,!**/Jenkinsfile,!**/buildSrc/**/*,
                                         !**/*.stml, !**/*.ttml, !**/*.txn, !**/*.xhtm, !**/*.xhtml, !**/*.class, !**/*.iml, !Checkmarx/Reports/*.*,
                                         !OSADependencies.json, !**/node_modules/**/*, !**/.cxsca-results.json, !**/.cxsca-sast-results.json, !.checkmarx/cx.config''', 		
                          forceScan: true, 
                          fullScanCycle: 10, 
                          groupId: '90', 
                          password: '{AQAAABAAAAAQqFNInEnWmBSxVacKsWHFkYyZNwZMmBe3Vf2dHtlu2lM=}', 
                          preset: '0', 
                          projectLevelCustomFields: '', 
                          projectName: "${params.CHECKMARX_PROJECT}", 
                          sastEnabled: true, 
                          serverUrl: "${env.CHECKMARX_URL}", 
                          sourceEncoding: '1', 
                          username: '', 
                          vulnerabilityThresholdResult: 'FAILURE', 
                          waitForResultsEnabled: true])
                }   
            }
        }

        stage('Clean and Build') {
            steps {
                script {
                  sh 'chmod +x gradlew'
				  sh './gradlew clean build'      
                }
            }
        } 
		
		stage('Publish') {
            steps {
               script {
                    sh 'npmrc b2bi-npm'
                    def publishOutput = sh(script: "yarn run publish", returnStdout: true).trim()
                    writeFile file: 'publishOutput.log', text: publishOutput
                    sh 'npmrc default'
                }
            }
        }

        stage('Blackduck Scan') { 
                when { expression { return params.RUN_BLACKDUCK_SCAN == 'true' && (env.GIT_BRANCH ==~ /^staging\/.*/ || env.GIT_BRANCH == 'master')  } }
                steps {
                    script {
                        
                      sh """
                        curl -s https://detect.synopsys.com/detect10.sh | \
                        bash -s -- \
                        --blackduck.url="${env.BLACKDUCK_URL}" \
                        --blackduck.api.token="${env.BLACKDUCK_API_TOKEN}" \
                        --detect.project.name="${params.BLACKDUCK_PROJECT}" \
                        --detect.project.version.name="${params.BLACKDUCK_PROJECT_VERSION}" \
                        --detect.source.path="${env.WORKSPACE}" \
                        --detect.detector.search.depth=10 \
                        --detect.included.detector.types=gradle,yarn,npm \
                        --detect.npm.dependency.types.excluded="DEV,PEER" \
                        --detect.tools=DETECTOR \
                        --detect.project.version.phase="${params.BLACKDUCK_PROJECT_PHASE}" \
                        --detect.npm.include.dev.dependencies=false \
                        --detect.yarn.prod.only=true \
                        --detect.yarn.dependency.types.excluded=NON_PRODUCTION \
                        --detect.yarn.excluded.workspaces=build-lib,unit-test-lib,workspaces/build-lib,workspaces/unit-test-lib,packages/build-lib,packages/unit-test-lib
                      """

                    }
               }
           }

    }
      	
    post {
        always {
            script
            {
            def versionChange = sh(script: 'grep "Version change detected" publishOutput.log || echo "No version changes detected."', returnStdout: true).trim() 
            def jellyScript = '${JELLY_SCRIPT,template="html.jelly"}'
            def emailBody = "${jellyScript}\n\n${versionChange}"
                
           emailext(
                to: mailingList,
                recipientProviders: [culprits(), requestor(), upstreamDevelopers()],
                replyTo: mailingList,
                subject: "Build #${currentBuild.number} ${currentBuild.currentResult}",
                mimeType: 'text/html',
                body: emailBody
            )
            }
        }

	    failure {
            emailext(
                to: '$DEFAULT_RECIPIENTS',
                recipientProviders: [culprits(), requestor()],
                replyTo: mailingList,
                subject: "Build #${currentBuild.number} ${currentBuild.currentResult}",
                mimeType: 'text/html',
                body: '${JELLY_SCRIPT,template="html.jelly"}'
            )
        }
    } 
}
# Guide for updating locales

This guide provides a step-by-step process for updating the locale JSON files in a B2BI UI shared repository. It includes instructions for cloning the repository, checking out to a specific branch, updating the locale files, and informing the core team about the changes.

<b>Note: The `en_US.json` file is the base file to refer to when generating locales for other languages.</b>

## Supported Languages

Below are the languages which we need to support and generate locales for.

| Language              | Code  | File       |
| --------------------- | ----- | ---------- |
| English (US)          | en_US | en_US.json |
| German                | de_DE | de_DE.json |
| Spanish (Spain)       | es_ES | es_ES.json |
| French                | fr_FR | fr_FR.json |
| Italian               | it_IT | it_IT.json |
| Japanese              | ja_JP | ja_JP.json |
| Korean                | ko    | ko.json    |
| Dutch                 | nl_NL | nl_NL.json |
| Portuguese (Brazil)   | pt_BR | pt_BR.json |
| Chinese (Simplified)  | zh    | zh.json    |
| Chinese (Traditional) | zh_TW | zh_TW.json |

## Step-by-Step Guide

- `Clone the Repository (if not already cloned)`

  ```
  git clone <repository-url>
  cd b2bi-ui-shared
  ```

- `Checkout to the Specific Branch`

  ```
  git checkout localization-updates
  ```

- `Take latest pull of master Branch`

  ```
  git pull origin master
  ```

- `Navigate to the Locales Folder`

  ```
  cd packages/<package-name>/locales
  ```

  where `<package-name>` is one of `shell` | `shell-components`. These pacakges have locales files.

- `Update the JSON Files`

  - Open the JSON files you need to update in your preferred code editor.
  - Make the necessary changes to the locale files.

- `Stage the Changes`

  - Stage the json files in which changes are made.

- `Commit the Changes`

  ```
  git commit -m "Update locale JSON files with new translations - [Add Timestamp Here]"
  ```

- `Push the Changes to the Remote Repository`

  ```
  git push origin localization-updates
  ```

- `Create a Pull Request`

  - Go to your repository homepage -> New pull request.
  - Create a new pull request for the changes you have pushed.

- `Inform the Core Team`

  - Send a message to the core team via your preferred communication channel.
  - Example message:

    ```
    Hi Team,

    I have updated the locale JSON files in the `public/locales` folder on the `localization-updates` branch for `b2bi-ui-shared` repo. The changes include new translations and corrections. I have committed the changes and created a pull request. The PR is ready for review.

    Thanks,
    [Your Name]
    ```

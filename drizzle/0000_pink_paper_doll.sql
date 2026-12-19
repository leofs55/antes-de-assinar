CREATE TABLE `account` (
	`id` varchar(36) NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` timestamp(3),
	`refresh_token_expires_at` timestamp(3),
	`scope` text,
	`password` text,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL,
	CONSTRAINT `account_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` varchar(36) NOT NULL,
	`expires_at` timestamp(3) NOT NULL,
	`token` varchar(255) NOT NULL,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`user_id` varchar(36) NOT NULL,
	CONSTRAINT `session_id` PRIMARY KEY(`id`),
	CONSTRAINT `session_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`email_verified` boolean NOT NULL DEFAULT false,
	`image` text,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL DEFAULT (now()),
	`papel` varchar(20) NOT NULL DEFAULT 'morador',
	`bloqueado` boolean NOT NULL DEFAULT false,
	CONSTRAINT `user_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `verification` (
	`id` varchar(36) NOT NULL,
	`identifier` varchar(255) NOT NULL,
	`value` text NOT NULL,
	`expires_at` timestamp(3) NOT NULL,
	`created_at` timestamp(3) NOT NULL DEFAULT (now()),
	`updated_at` timestamp(3) NOT NULL DEFAULT (now()),
	CONSTRAINT `verification_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `avaliacao` (
	`id` int AUTO_INCREMENT NOT NULL,
	`imovel_id` int NOT NULL,
	`autor_id` varchar(36) NOT NULL,
	`relato` varchar(600) NOT NULL DEFAULT '',
	`recomenda` enum('sim','com_ressalvas','nao') NOT NULL,
	`saiu_em` date,
	`declarou_sem_vinculo` boolean NOT NULL,
	`situacao` enum('publicada','oculta') NOT NULL DEFAULT 'publicada',
	`publicada_em` timestamp NOT NULL DEFAULT (now()),
	`atualizada_em` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `avaliacao_id` PRIMARY KEY(`id`),
	CONSTRAINT `avaliacao_unica` UNIQUE(`imovel_id`,`autor_id`)
);
--> statement-breakpoint
CREATE TABLE `avaliacao_nota` (
	`avaliacao_id` int NOT NULL,
	`grupo` enum('imovel','bairro') NOT NULL,
	`criterio` varchar(40) NOT NULL,
	`nota` tinyint NOT NULL,
	CONSTRAINT `avaliacao_nota_avaliacao_id_grupo_criterio_pk` PRIMARY KEY(`avaliacao_id`,`grupo`,`criterio`),
	CONSTRAINT `nota_de_1_a_5` CHECK(`avaliacao_nota`.`nota` between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE `avaliacao_problema` (
	`avaliacao_id` int NOT NULL,
	`problema` varchar(40) NOT NULL,
	CONSTRAINT `avaliacao_problema_avaliacao_id_problema_pk` PRIMARY KEY(`avaliacao_id`,`problema`)
);
--> statement-breakpoint
CREATE TABLE `bairro` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(80) NOT NULL,
	`slug` varchar(80) NOT NULL,
	`cidade` varchar(80) NOT NULL,
	`cidade_slug` varchar(80) NOT NULL,
	`uf` char(2) NOT NULL,
	CONSTRAINT `bairro_id` PRIMARY KEY(`id`),
	CONSTRAINT `bairro_unico` UNIQUE(`uf`,`cidade_slug`,`slug`)
);
--> statement-breakpoint
CREATE TABLE `confirmacao_resolucao` (
	`resposta_id` int NOT NULL,
	`avaliacao_id` int NOT NULL,
	`criado_em` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `confirmacao_resolucao_resposta_id_avaliacao_id_pk` PRIMARY KEY(`resposta_id`,`avaliacao_id`)
);
--> statement-breakpoint
CREATE TABLE `denuncia` (
	`id` int AUTO_INCREMENT NOT NULL,
	`avaliacao_id` int NOT NULL,
	`autor_id` varchar(36) NOT NULL,
	`motivo` enum('vinculo','informacao_falsa','dados_pessoais','ofensa') NOT NULL,
	`situacao` enum('aberta','procedente','improcedente') NOT NULL DEFAULT 'aberta',
	`criado_em` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `denuncia_id` PRIMARY KEY(`id`),
	CONSTRAINT `denuncia_unica` UNIQUE(`avaliacao_id`,`autor_id`)
);
--> statement-breakpoint
CREATE TABLE `endereco_privado` (
	`avaliacao_id` int NOT NULL,
	`numero_cifrado` varchar(255) NOT NULL,
	CONSTRAINT `endereco_privado_avaliacao_id` PRIMARY KEY(`avaliacao_id`)
);
--> statement-breakpoint
CREATE TABLE `imovel` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bairro_id` int NOT NULL,
	`tipo` enum('condominio','rua') NOT NULL,
	`nome` varchar(120) NOT NULL,
	`nome_slug` varchar(120) NOT NULL,
	`slug` varchar(200) NOT NULL,
	`busca` varchar(400) NOT NULL,
	`criado_em` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `imovel_id` PRIMARY KEY(`id`),
	CONSTRAINT `imovel_slug_unique` UNIQUE(`slug`),
	CONSTRAINT `imovel_unico` UNIQUE(`bairro_id`,`nome_slug`)
);
--> statement-breakpoint
CREATE TABLE `registro_moderacao` (
	`id` int AUTO_INCREMENT NOT NULL,
	`moderador_id` varchar(36),
	`acao` varchar(40) NOT NULL,
	`alvo_tipo` varchar(40) NOT NULL,
	`alvo_id` varchar(36) NOT NULL,
	`motivo` text NOT NULL,
	`criado_em` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `registro_moderacao_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `responsavel_imovel` (
	`imovel_id` int NOT NULL,
	`usuario_id` varchar(36) NOT NULL,
	`situacao` enum('pendente','aprovado','recusado') NOT NULL DEFAULT 'pendente',
	`criado_em` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `responsavel_imovel_imovel_id_usuario_id_pk` PRIMARY KEY(`imovel_id`,`usuario_id`)
);
--> statement-breakpoint
CREATE TABLE `resposta` (
	`id` int AUTO_INCREMENT NOT NULL,
	`imovel_id` int NOT NULL,
	`autor_id` varchar(36) NOT NULL,
	`problema` varchar(40),
	`texto` varchar(600) NOT NULL,
	`situacao` enum('publicada','oculta') NOT NULL DEFAULT 'publicada',
	`criado_em` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `resposta_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `verificacao` (
	`avaliacao_id` int NOT NULL,
	`codigo` varchar(12) NOT NULL,
	`situacao` enum('pendente','aprovada','recusada') NOT NULL DEFAULT 'pendente',
	`decidida_por` varchar(36),
	`decidida_em` timestamp,
	CONSTRAINT `verificacao_avaliacao_id` PRIMARY KEY(`avaliacao_id`),
	CONSTRAINT `verificacao_codigo_unique` UNIQUE(`codigo`)
);
--> statement-breakpoint
ALTER TABLE `account` ADD CONSTRAINT `account_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `session` ADD CONSTRAINT `session_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `avaliacao` ADD CONSTRAINT `avaliacao_imovel_id_imovel_id_fk` FOREIGN KEY (`imovel_id`) REFERENCES `imovel`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `avaliacao` ADD CONSTRAINT `avaliacao_autor_id_user_id_fk` FOREIGN KEY (`autor_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `avaliacao_nota` ADD CONSTRAINT `avaliacao_nota_avaliacao_id_avaliacao_id_fk` FOREIGN KEY (`avaliacao_id`) REFERENCES `avaliacao`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `avaliacao_problema` ADD CONSTRAINT `avaliacao_problema_avaliacao_id_avaliacao_id_fk` FOREIGN KEY (`avaliacao_id`) REFERENCES `avaliacao`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `confirmacao_resolucao` ADD CONSTRAINT `confirmacao_resolucao_resposta_id_resposta_id_fk` FOREIGN KEY (`resposta_id`) REFERENCES `resposta`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `confirmacao_resolucao` ADD CONSTRAINT `confirmacao_resolucao_avaliacao_id_avaliacao_id_fk` FOREIGN KEY (`avaliacao_id`) REFERENCES `avaliacao`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `denuncia` ADD CONSTRAINT `denuncia_avaliacao_id_avaliacao_id_fk` FOREIGN KEY (`avaliacao_id`) REFERENCES `avaliacao`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `denuncia` ADD CONSTRAINT `denuncia_autor_id_user_id_fk` FOREIGN KEY (`autor_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `endereco_privado` ADD CONSTRAINT `endereco_privado_avaliacao_id_avaliacao_id_fk` FOREIGN KEY (`avaliacao_id`) REFERENCES `avaliacao`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `imovel` ADD CONSTRAINT `imovel_bairro_id_bairro_id_fk` FOREIGN KEY (`bairro_id`) REFERENCES `bairro`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `registro_moderacao` ADD CONSTRAINT `registro_moderacao_moderador_id_user_id_fk` FOREIGN KEY (`moderador_id`) REFERENCES `user`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `responsavel_imovel` ADD CONSTRAINT `responsavel_imovel_imovel_id_imovel_id_fk` FOREIGN KEY (`imovel_id`) REFERENCES `imovel`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `responsavel_imovel` ADD CONSTRAINT `responsavel_imovel_usuario_id_user_id_fk` FOREIGN KEY (`usuario_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `resposta` ADD CONSTRAINT `resposta_imovel_id_imovel_id_fk` FOREIGN KEY (`imovel_id`) REFERENCES `imovel`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `resposta` ADD CONSTRAINT `resposta_autor_id_user_id_fk` FOREIGN KEY (`autor_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `verificacao` ADD CONSTRAINT `verificacao_avaliacao_id_avaliacao_id_fk` FOREIGN KEY (`avaliacao_id`) REFERENCES `avaliacao`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `verificacao` ADD CONSTRAINT `verificacao_decidida_por_user_id_fk` FOREIGN KEY (`decidida_por`) REFERENCES `user`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `account_userId_idx` ON `account` (`user_id`);--> statement-breakpoint
CREATE INDEX `session_userId_idx` ON `session` (`user_id`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);--> statement-breakpoint
CREATE INDEX `avaliacao_recentes` ON `avaliacao` (`situacao`,`publicada_em`);--> statement-breakpoint
CREATE INDEX `denuncia_fila` ON `denuncia` (`situacao`,`criado_em`);--> statement-breakpoint
CREATE INDEX `resposta_imovel` ON `resposta` (`imovel_id`,`situacao`);
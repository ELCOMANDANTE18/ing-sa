package com.isa.kanban.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

public class BoardTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2 * Integer.MAX_VALUE));

    public static Board getBoardSample1() {
        return new Board().id(1L).name("name1");
    }

    public static Board getBoardSample2() {
        return new Board().id(2L).name("name2");
    }

    public static Board getBoardRandomSampleGenerator() {
        return new Board().id(longCount.incrementAndGet()).name(UUID.randomUUID().toString());
    }
}
